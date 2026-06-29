const pool = require('../utils/db');

const PINCODE_RE = /^[1-9][0-9]{5}$/; // standard 6-digit Indian PIN code, can't start with 0

exports.getAll = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC',
      [req.user.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.create = async (req, res) => {
  const client = await pool.connect();
  try {
    const { label, full_name, phone, address_line, city, state, pincode, latitude, longitude, is_default } = req.body;

    if (!full_name || !phone || !address_line || !city || !state || !pincode) {
      return res.status(400).json({ success: false, message: 'All address fields are required' });
    }
    if (!PINCODE_RE.test(pincode)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 6-digit Indian pincode' });
    }

    await client.query('BEGIN');

    // First address for a user is always the default; otherwise respect the request.
    const existingCount = await client.query('SELECT COUNT(*) FROM addresses WHERE user_id = $1', [req.user.id]);
    const makeDefault = existingCount.rows[0].count === '0' || !!is_default;

    if (makeDefault) {
      await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }

    const result = await client.query(
      `INSERT INTO addresses (user_id, label, full_name, phone, address_line, city, state, pincode, country, latitude, longitude, is_default)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,'India',$9,$10,$11) RETURNING *`,
      [req.user.id, label || 'Home', full_name, phone, address_line, city, state, pincode, latitude || null, longitude || null, makeDefault]
    );

    await client.query('COMMIT');
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

exports.update = async (req, res) => {
  const client = await pool.connect();
  try {
    const { label, full_name, phone, address_line, city, state, pincode, latitude, longitude, is_default } = req.body;

    if (pincode && !PINCODE_RE.test(pincode)) {
      return res.status(400).json({ success: false, message: 'Enter a valid 6-digit Indian pincode' });
    }

    const existing = await client.query('SELECT * FROM addresses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!existing.rows[0]) return res.status(404).json({ success: false, message: 'Address not found' });
    const cur = existing.rows[0];

    await client.query('BEGIN');
    if (is_default) {
      await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    }

    const result = await client.query(
      `UPDATE addresses SET label=$1, full_name=$2, phone=$3, address_line=$4, city=$5, state=$6, pincode=$7,
         latitude=$8, longitude=$9, is_default=$10, updated_at=NOW()
       WHERE id=$11 AND user_id=$12 RETURNING *`,
      [
        label ?? cur.label, full_name ?? cur.full_name, phone ?? cur.phone, address_line ?? cur.address_line,
        city ?? cur.city, state ?? cur.state, pincode ?? cur.pincode,
        latitude ?? cur.latitude, longitude ?? cur.longitude,
        is_default !== undefined ? !!is_default : cur.is_default,
        req.params.id, req.user.id
      ]
    );
    await client.query('COMMIT');
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

exports.remove = async (req, res) => {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const existing = await client.query('SELECT * FROM addresses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!existing.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ success: false, message: 'Address not found' }); }

    await client.query('DELETE FROM addresses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);

    if (existing.rows[0].is_default) {
      const next = await client.query('SELECT id FROM addresses WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1', [req.user.id]);
      if (next.rows[0]) await client.query('UPDATE addresses SET is_default = true WHERE id = $1', [next.rows[0].id]);
    }

    await client.query('COMMIT');
    res.json({ success: true, message: 'Address removed' });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

exports.setDefault = async (req, res) => {
  const client = await pool.connect();
  try {
    const existing = await client.query('SELECT id FROM addresses WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
    if (!existing.rows[0]) return res.status(404).json({ success: false, message: 'Address not found' });

    await client.query('BEGIN');
    await client.query('UPDATE addresses SET is_default = false WHERE user_id = $1', [req.user.id]);
    const result = await client.query('UPDATE addresses SET is_default = true WHERE id = $1 RETURNING *', [req.params.id]);
    await client.query('COMMIT');
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};
