const pool = require('../utils/db');

// List all parts across all products (used by the Shop/browse page)
exports.getAll = async (req, res) => {
  try {
    const { search, page = 1, limit = 50 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT pt.*, p.name as product_name FROM parts pt
                 LEFT JOIN products p ON pt.product_id = p.id
                 WHERE pt.is_active = true`;
    const params = [];

    if (search) { params.push(`%${search}%`); query += ` AND pt.name ILIKE $${params.length}`; }

    query += ` ORDER BY pt.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Used by both: the product page (machines) and the standalone part detail page
exports.getByProduct = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM parts WHERE product_id = $1 AND is_active = true ORDER BY name',
      [req.params.productId]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pt.*, p.name as product_name FROM parts pt
       LEFT JOIN products p ON pt.product_id = p.id
       WHERE pt.id = $1 AND pt.is_active = true`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Part not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getByCategory = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT pt.*, p.name as product_name FROM parts pt
       JOIN products p ON pt.product_id = p.id
       WHERE p.category_id = (SELECT id FROM categories WHERE slug = $1 LIMIT 1)
       AND pt.is_active = true ORDER BY pt.name`,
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
    const { product_id, name, part_number, description, price, stock } = req.body;
    const thumbnail = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : null;
    const images = req.files?.images ? req.files.images.map(f => `/uploads/images/${f.filename}`) : [];

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'Product is required for a part' });
    }

    const result = await pool.query(
      `INSERT INTO parts (product_id, name, part_number, description, price, stock, thumbnail, images)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING *`,
      [product_id, name, part_number, description, price, stock, thumbnail, JSON.stringify(images)]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { product_id, name, part_number, description, price, stock, is_active } = req.body;

    if (!product_id) {
      return res.status(400).json({ success: false, message: 'Product is required for a part' });
    }

    const result = await pool.query(
      `UPDATE parts SET product_id=$1, name=$2, part_number=$3, description=$4, price=$5, stock=$6, is_active=$7, updated_at=NOW()
       WHERE id=$8 RETURNING *`,
      [product_id, name, part_number, description, price, stock, is_active !== false && is_active !== 'false', req.params.id]
    );

    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Part not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await pool.query('UPDATE parts SET is_active = false WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Part deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};