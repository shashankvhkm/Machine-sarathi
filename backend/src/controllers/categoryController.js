

const pool = require('../utils/db');

exports.update = async (req, res) => {
  try {
    const { name } = req.body;
    const image = req.files?.image?.[0] ? `/uploads/images/${req.files.image[0].filename}` : undefined;

    const current = await pool.query('SELECT * FROM categories WHERE id = $1', [req.params.id]);
    if (!current.rows[0]) return res.status(404).json({ success: false, message: 'Category not found' });

    const result = await pool.query(
      `UPDATE categories SET name = COALESCE($1, name), image = COALESCE($2, image) WHERE id = $3 RETURNING *`,
      [name, image, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('category update error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};


exports.create = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) return res.status(400).json({ success: false, message: 'Name is required' });

    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const image = req.files?.image?.[0] ? `/uploads/images/${req.files.image[0].filename}` : null;

    const result = await pool.query(
      `INSERT INTO categories (name, slug, image) VALUES ($1, $2, $3) RETURNING *`,
      [name, slug, image]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    console.error('category create error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.delete = async (req, res) => {
  try {
    const inUse = await pool.query('SELECT COUNT(*) FROM products WHERE category_id = $1', [req.params.id]);
    if (parseInt(inUse.rows[0].count) > 0) {
      return res.status(400).json({ 
        success: false, 
        message: `Cannot delete — ${inUse.rows[0].count} product(s) still use this category. Reassign or delete those products first.` 
      });
    }
    await pool.query('DELETE FROM categories WHERE id = $1', [req.params.id]);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) {
    console.error('category delete error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
};