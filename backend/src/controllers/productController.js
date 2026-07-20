const pool = require('../utils/db');

exports.getAll = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    let query = `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = true`;
    const params = [];

    if (category) { params.push(category); query += ` AND c.slug = $${params.length}`; }
    if (search) { params.push(`%${search}%`); query += ` AND p.name ILIKE $${params.length}`; }

    query += ` ORDER BY p.featured DESC, p.created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = $1 AND p.is_active = true`,
      [req.params.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getCategories = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
          id,
          name,
          slug,
          icon,
          image,
          created_at
       FROM categories
       ORDER BY name`
    );

    res.json({
      success: true,
      data: result.rows
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: err.message
    });
  }
};

// Admin
exports.create = async (req, res) => {
  try {
    const { name, description, category_id, price, stock, specifications, featured } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    const thumbnail = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : null;
    const images = req.files?.images ? req.files.images.map(f => `/uploads/images/${f.filename}`) : [];

    const result = await pool.query(
      `INSERT INTO products (name, slug, description, category_id, price, stock, thumbnail, images, specifications, featured)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [name, slug, description, category_id, price, stock, thumbnail, JSON.stringify(images), specifications || '{}', featured || false]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, category_id, price, stock, specifications, featured, is_active } = req.body;
    const thumbnail = req.files?.thumbnail?.[0] ? `/uploads/images/${req.files.thumbnail[0].filename}` : undefined;
    const newImages = req.files?.images ? req.files.images.map(f => `/uploads/images/${f.filename}`) : undefined;

    const current = await pool.query('SELECT * FROM products WHERE id = $1', [req.params.id]);
    if (!current.rows[0]) return res.status(404).json({ success: false, message: 'Not found' });

    const result = await pool.query(
      `UPDATE products SET name=$1, description=$2, category_id=$3, price=$4, stock=$5,
       thumbnail=COALESCE($6, thumbnail), images=COALESCE($7, images),
       specifications=$8, featured=$9, is_active=$10, updated_at=NOW() WHERE id=$11 RETURNING *`,
      [name, description, category_id, price, stock, thumbnail,
       newImages ? JSON.stringify(newImages) : null, specifications || '{}', featured, is_active !== false, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    await pool.query('UPDATE products SET is_active = false WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
