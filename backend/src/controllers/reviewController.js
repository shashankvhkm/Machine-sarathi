const pool = require('../utils/db');

// GET /api/reviews/product/:productId
// Returns all reviews for a product + aggregated rating
exports.getByProduct = async (req, res) => {
  try {
    const { productId } = req.params;
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;

    const [reviews, agg] = await Promise.all([
      pool.query(
        `SELECT r.*, u.full_name, u.profile_image
         FROM product_reviews r
         JOIN users u ON u.id = r.user_id
         WHERE r.product_id = $1
         ORDER BY r.created_at DESC
         LIMIT $2 OFFSET $3`,
        [productId, limit, offset]
      ),
      pool.query(
        `SELECT
           COUNT(*)::int                          AS total,
           ROUND(AVG(rating)::numeric, 1)::float  AS average,
           COUNT(*) FILTER (WHERE rating = 5)::int AS five,
           COUNT(*) FILTER (WHERE rating = 4)::int AS four,
           COUNT(*) FILTER (WHERE rating = 3)::int AS three,
           COUNT(*) FILTER (WHERE rating = 2)::int AS two,
           COUNT(*) FILTER (WHERE rating = 1)::int AS one
         FROM product_reviews WHERE product_id = $1`,
        [productId]
      ),
    ]);

    // Attach caller's own review flag
    let myReview = null;
    if (req.user) {
      const mine = await pool.query(
        'SELECT * FROM product_reviews WHERE product_id=$1 AND user_id=$2',
        [productId, req.user.id]
      );
      myReview = mine.rows[0] || null;
    }

    res.json({
      success: true,
      data: reviews.rows,
      aggregate: agg.rows[0],
      myReview,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/reviews/product/:productId
exports.create = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, title, body } = req.body;

    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ success: false, message: 'Rating must be 1–5' });

    const result = await pool.query(
      `INSERT INTO product_reviews (product_id, user_id, rating, title, body)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (product_id, user_id) DO UPDATE
         SET rating=$3, title=$4, body=$5, updated_at=NOW()
       RETURNING *`,
      [productId, req.user.id, rating, title || null, body || null]
    );

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /api/reviews/:id
exports.delete = async (req, res) => {
  try {
    const result = await pool.query(
      'DELETE FROM product_reviews WHERE id=$1 AND user_id=$2 RETURNING id',
      [req.params.id, req.user.id]
    );
    if (!result.rowCount)
      return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: DELETE any review
exports.adminDelete = async (req, res) => {
  try {
    await pool.query('DELETE FROM product_reviews WHERE id=$1', [req.params.id]);
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};