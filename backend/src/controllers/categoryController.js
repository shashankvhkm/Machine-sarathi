const pool = require('../utils/db');
const path = require('path');

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM categories ORDER BY name'
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const image = req.file ? `/uploads/images/${req.file.filename}` : null;

    const result = await pool.query(
      `INSERT INTO categories (name, slug, description, image, is_active)
       VALUES ($1, $2, $3, $4, true) RETURNING *`,
      [name, slug, description || null, image]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.update = async (req, res) => {
  try {
    const { name, description, is_active } = req.body;
    const existing = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!existing.rows[0]) return res.status(404).json({ success: false, message: 'Not found' });

    const image = req.file ? `/uploads/images/${req.file.filename}` : existing.rows[0].image;
    const slug = name ? name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') : existing.rows[0].slug;

    const result = await pool.query(
      `UPDATE categories SET name=COALESCE($1,name), slug=$2, description=COALESCE($3,description),
       image=$4, is_active=COALESCE($5,is_active), updated_at=NOW() WHERE id=$6 RETURNING *`,
      [name, slug, description, image, is_active !== undefined ? is_active : existing.rows[0].is_active, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.remove = async (req, res) => {
  try {
    await pool.query('DELETE FROM categories WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};