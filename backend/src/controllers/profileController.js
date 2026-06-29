const pool = require('../utils/db');

exports.update = async (req, res) => {
  try {
    const { full_name, phone, location } = req.body;
    const profile_image = req.file ? `/uploads/images/${req.file.filename}` : undefined;

    const result = await pool.query(
      `UPDATE users SET full_name=$1, phone=$2, location=$3,
       profile_image=COALESCE($4, profile_image), updated_at=NOW()
       WHERE id=$5 RETURNING id, full_name, email, phone, location, profile_image, role`,
      [full_name, phone, location, profile_image, req.user.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getFavourites = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.id, p.name, p.thumbnail, p.price FROM favourites f
       JOIN products p ON f.product_id = p.id WHERE f.user_id = $1 ORDER BY f.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleFavourite = async (req, res) => {
  try {
    const { product_id } = req.body;
    const exists = await pool.query('SELECT id FROM favourites WHERE user_id=$1 AND product_id=$2', [req.user.id, product_id]);
    if (exists.rows[0]) {
      await pool.query('DELETE FROM favourites WHERE user_id=$1 AND product_id=$2', [req.user.id, product_id]);
      res.json({ success: true, data: { isFavourite: false } });
    } else {
      await pool.query('INSERT INTO favourites (user_id, product_id) VALUES ($1,$2)', [req.user.id, product_id]);
      res.json({ success: true, data: { isFavourite: true } });
    }
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getHistory = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM view_history WHERE user_id=$1 ORDER BY viewed_at DESC LIMIT 50',
      [req.user.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
