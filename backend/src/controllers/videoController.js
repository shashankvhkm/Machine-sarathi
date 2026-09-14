const pool = require('../utils/db');
const fs = require('fs');
const path = require('path');
const { issueStreamToken, verifyStreamToken } = require('../utils/videoToken');
const { verifyPaymentSignature } = require('../utils/razorpay');
const hasPurchasedVideo = async (userId, videoId) => {
  const result = await pool.query(
    'SELECT id FROM video_purchases WHERE user_id = $1 AND video_id = $2',
    [userId, videoId]
  );
  return result.rows.length > 0;
};

exports.getByProduct = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, title, description, thumbnail, duration, is_free, price, views FROM videos WHERE product_id = $1 AND is_active = true ORDER BY created_at',
      [req.params.productId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const video = await pool.query('SELECT * FROM videos WHERE id = $1 AND is_active = true', [req.params.id]);
    if (!video.rows[0]) return res.status(404).json({ success: false, message: 'Video not found' });

    const v = video.rows[0];
    await pool.query('UPDATE videos SET views = views + 1 WHERE id = $1', [v.id]);

    let canWatch = v.is_free;
    let accessType = 'free';

   
    const related = await pool.query(
      'SELECT id, name, thumbnail, price FROM parts WHERE product_id = $1 AND is_active = true LIMIT 5',
      [v.product_id]
    );

    const counts = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE reaction='like') as likes, COUNT(*) FILTER (WHERE reaction='dislike') as dislikes
       FROM video_reactions WHERE video_id = $1`,
      [v.id]
    );

    let myReaction = null;
    if (req.user) {
      const mine = await pool.query('SELECT reaction FROM video_reactions WHERE user_id=$1 AND video_id=$2', [req.user.id, v.id]);
      myReaction = mine.rows[0]?.reaction || null;
    }

    if (req.user) {
      await pool.query(
        `INSERT INTO view_history (user_id, item_type, item_id, item_name, item_thumbnail) VALUES ($1,'video',$2,$3,$4)
         ON CONFLICT DO NOTHING`,
        [req.user.id, v.id, v.title, v.thumbnail]
      );
    }

    const response = {
      id: v.id, title: v.title, description: v.description, product_id: v.product_id,
      thumbnail: v.thumbnail, duration: v.duration, is_free: v.is_free,
      price: v.price, views: v.views + 1,
      canWatch, accessType,
      likes: parseInt(counts.rows[0].likes), dislikes: parseInt(counts.rows[0].dislikes), myReaction,
      relatedParts: related.rows
    };

if (canWatch && req.user) {
    response.streamToken = issueStreamToken(req.user.id, v.id);
} else {
    response.previewToken = issueStreamToken(
    'preview',
    v.id,
    { preview: true }
);
}

    res.json({ success: true, data: response });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
exports.getAllVideos = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.id, v.title, v.thumbnail, v.duration, v.is_free, v.price, v.views, p.name as product_name
       FROM videos v LEFT JOIN products p ON v.product_id = p.id
       WHERE v.is_active = true ORDER BY v.created_at DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error('getAllVideos error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

// YouTube-style "up next" list: other videos for the same machine first, then backfill from elsewhere.
exports.getRelated = async (req, res) => {
  try {
    const video = await pool.query('SELECT product_id FROM videos WHERE id = $1', [req.params.id]);
    if (!video.rows[0]) return res.json({ success: true, data: [] });
    const productId = video.rows[0].product_id;

    const sameProduct = await pool.query(
      `SELECT id, title, thumbnail, duration, is_free, price, views FROM videos
       WHERE product_id = $1 AND id != $2 AND is_active = true ORDER BY views DESC LIMIT 8`,
      [productId, req.params.id]
    );

    let results = sameProduct.rows;
    if (results.length < 8) {
      const exclude = [req.params.id, ...results.map(r => r.id)];
      const others = await pool.query(
        `SELECT id, title, thumbnail, duration, is_free, price, views FROM videos
         WHERE is_active = true AND id != ALL($1::uuid[]) ORDER BY views DESC LIMIT $2`,
        [exclude, 8 - results.length]
      );
      results = results.concat(others.rows);
    }

    res.json({ success: true, data: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Toggle like/dislike for the current user.
exports.react = async (req, res) => {
  try {
    const { reaction } = req.body;
    if (!['like', 'dislike'].includes(reaction)) return res.status(400).json({ success: false, message: 'Invalid reaction' });

    const existing = await pool.query('SELECT reaction FROM video_reactions WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);

    if (existing.rows[0] && existing.rows[0].reaction === reaction) {
      await pool.query('DELETE FROM video_reactions WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);
    } else {
      await pool.query(
        `INSERT INTO video_reactions (user_id, video_id, reaction) VALUES ($1,$2,$3)
         ON CONFLICT (user_id, video_id) DO UPDATE SET reaction = $3`,
        [req.user.id, req.params.id, reaction]
      );
    }

    const counts = await pool.query(
      `SELECT COUNT(*) FILTER (WHERE reaction='like') as likes, COUNT(*) FILTER (WHERE reaction='dislike') as dislikes
       FROM video_reactions WHERE video_id = $1`,
      [req.params.id]
    );
    const mine = await pool.query('SELECT reaction FROM video_reactions WHERE user_id=$1 AND video_id=$2', [req.user.id, req.params.id]);

    res.json({ success: true, data: { likes: parseInt(counts.rows[0].likes), dislikes: parseInt(counts.rows[0].dislikes), myReaction: mine.rows[0]?.reaction || null } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
exports.purchaseVideo = async (req, res) => {
  try {
    const { video_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!video_id) {
      return res.status(400).json({ success: false, message: 'video_id is required' });
    }
    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const video = await pool.query('SELECT id, price FROM videos WHERE id = $1 AND is_active = true', [video_id]);
    if (!video.rows[0]) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const already = await pool.query(
      'SELECT id FROM video_purchases WHERE user_id = $1 AND video_id = $2',
      [req.user.id, video_id]
    );
    if (already.rows[0]) {
      return res.json({ success: true, message: 'Already purchased' });
    }

    await pool.query(
      `INSERT INTO video_purchases (user_id, video_id, payment_reference, amount)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, video_id, razorpay_payment_id, video.rows[0].price]
    );

    res.json({ success: true, message: 'Video unlocked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};



// Called after Razorpay checkout succeeds on the frontend for a single paid video.
exports.purchaseVideo = async (req, res) => {
  try {
    const { video_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!video_id) {
      return res.status(400).json({ success: false, message: 'video_id is required' });
    }

    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    // Confirm the video exists and isn't already purchased
    const video = await pool.query('SELECT id, price FROM videos WHERE id = $1 AND is_active = true', [video_id]);
    if (!video.rows[0]) {
      return res.status(404).json({ success: false, message: 'Video not found' });
    }

    const already = await pool.query(
      'SELECT id FROM video_purchases WHERE user_id = $1 AND video_id = $2',
      [req.user.id, video_id]
    );
    if (already.rows[0]) {
      return res.json({ success: true, message: 'Already purchased' });
    }

    await pool.query(
      `INSERT INTO video_purchases (user_id, video_id, payment_reference, amount)
       VALUES ($1, $2, $3, $4)`,
      [req.user.id, video_id, razorpay_payment_id, video.rows[0].price]
    );

    res.json({ success: true, message: 'Video unlocked' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};







// Authenticated, Range-aware video streaming. This is the ONLY way video bytes
// ever leave the server — there is no public static URL for /uploads/videos.
exports.stream = async (req, res) => {
  try {
    const token = req.query.token;
    if (!token) return res.status(401).json({ success: false, message: 'Missing stream token' });

    let decoded;
    try {
      decoded = verifyStreamToken(token);
    } catch {
      return res.status(401).json({ success: false, message: 'Stream link expired — reopen the video to keep watching' });
    }
    if (decoded.vid !== req.params.id) return res.status(403).json({ success: false, message: 'Token does not match this video' });

    const video = await pool.query('SELECT * FROM videos WHERE id = $1 AND is_active = true', [req.params.id]);
    if (!video.rows[0]) return res.status(404).end();
    const v = video.rows[0];

    let allowed = decoded.preview || v.is_free;
    if (!allowed) {
      allowed = await hasPurchasedVideo(decoded.uid, v.id);
    }
    if (!allowed) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    const filePath = path.join(__dirname, '../..', v.video_url);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ success: false, message: 'Video file not found' });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const range = req.headers.range;

    res.setHeader('Content-Disposition', 'inline');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');

    // Cap servable bytes for preview tokens to ~15 seconds worth
    let maxByte = fileSize - 1;
    if (decoded.preview && v.duration) {
      const bytesPerSecond = fileSize / v.duration;
      maxByte = Math.min(fileSize - 1, Math.floor(bytesPerSecond * 15));
    }

    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      let start = parseInt(parts[0], 10);
      let end = parts[1] ? parseInt(parts[1], 10) : maxByte;

      if (start > maxByte) {
        res.writeHead(416, { 'Content-Range': `bytes */${fileSize}` });
        return res.end();
      }
      end = Math.min(end, maxByte);

      const chunkSize = (end - start) + 1;
      const stream = fs.createReadStream(filePath, { start, end });
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${fileSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': 'video/mp4'
      });
      stream.pipe(res);
    } else {
      const chunkSize = maxByte + 1;
      res.writeHead(200, { 'Content-Length': chunkSize, 'Content-Type': 'video/mp4', 'Accept-Ranges': 'bytes' });
      fs.createReadStream(filePath, { start: 0, end: maxByte }).pipe(res);
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
exports.getByCategory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT v.id, v.title, v.thumbnail, v.duration, v.is_free, v.price, v.views, p.name as product_name
       FROM videos v
       JOIN products p ON v.product_id = p.id
       WHERE p.category_id = (SELECT id FROM categories WHERE slug = $1 LIMIT 1)
       AND v.is_active = true ORDER BY v.created_at DESC`,
      [req.params.slug]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
// Admin
exports.create = async (req, res) => {
  try {
    const { product_id, title, description, duration, is_free, price } = req.body;
const durationValue = duration ? parseInt(duration, 10) : null;
    const video_url = req.files?.video?.[0] ? `/uploads/videos/${req.files.video[0].filename}` : req.body.video_url;
    const thumbnail = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : null;

    const result = await pool.query(
      `INSERT INTO videos (product_id, title, description, video_url, thumbnail, duration, is_free, price)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [product_id, title, description, video_url, thumbnail, durationValue, is_free !== 'false', parseFloat(price) || 0]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { title, description, duration, is_free, price, is_active } = req.body;
const durationValue = duration ? parseInt(duration, 10) : null;

    const existing = await pool.query('SELECT video_url, thumbnail FROM videos WHERE id=$1', [req.params.id]);
    const current = existing.rows[0];

    const video_url = req.files?.video?.[0] ? `/uploads/videos/${req.files.video[0].filename}` : current.video_url;
    const thumbnail = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : current.thumbnail;

    const result = await pool.query(
      `UPDATE videos SET title=$1, description=$2, video_url=$3, thumbnail=$4, duration=$5, is_free=$6, price=$7, is_active=$8, updated_at=NOW()
       WHERE id=$9 RETURNING *`,
      [title, description, video_url, thumbnail, durationValue, is_free !== 'false', parseFloat(price) || 0, is_active !== 'false', req.params.id]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await pool.query('UPDATE videos SET is_active = false WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Video deleted' });
  } catch (err) {
  console.error("GET ONE ERROR:", err);
  res.status(500).json({
    success: false,
    message: err.message
  });
}
};  