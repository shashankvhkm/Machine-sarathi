const pool = require('../utils/db');

exports.getOrCreateRoom = async (req, res) => {
  try {
    let result = await pool.query('SELECT * FROM chat_rooms WHERE user_id=$1', [req.user.id]);
    if (!result.rows[0]) {
      result = await pool.query('INSERT INTO chat_rooms (user_id) VALUES ($1) RETURNING *', [req.user.id]);
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const room = await pool.query('SELECT * FROM chat_rooms WHERE id=$1', [req.params.roomId]);
    if (!room.rows[0]) return res.status(404).json({ success: false, message: 'Room not found' });
    if (req.user.role !== 'admin' && room.rows[0].user_id !== req.user.id)
      return res.status(403).json({ success: false, message: 'Forbidden' });

    const msgs = await pool.query(
      `SELECT m.*, u.full_name as sender_name, u.profile_image as sender_image
       FROM messages m LEFT JOIN users u ON m.sender_id = u.id
       WHERE m.room_id=$1 ORDER BY m.created_at ASC`,
      [req.params.roomId]
    );

    // Mark as read
    const markField = req.user.role === 'admin' ? 'admin_unread = 0' : 'user_unread = 0';
    await pool.query(`UPDATE chat_rooms SET ${markField} WHERE id=$1`, [req.params.roomId]);

    res.json({ success: true, data: msgs.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.sendMessage = async (req, res) => {
  try {
    const { room_id, message } = req.body;
    const attachment_url = req.file ? `/uploads/${req.file.mimetype.startsWith('image') ? 'images' : 'misc'}/${req.file.filename}` : null;

    const result = await pool.query(
      `INSERT INTO messages (room_id, sender_id, sender_role, message, attachment_url)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [room_id, req.user.id, req.user.role, message, attachment_url]
    );

    const counterField = req.user.role === 'admin' ? 'user_unread = user_unread + 1' : 'admin_unread = admin_unread + 1';
    await pool.query(`UPDATE chat_rooms SET last_message=$1, last_message_at=NOW(), ${counterField} WHERE id=$2`,
      [message || 'Attachment', room_id]);

    // Emit via socket
    if (req.io) req.io.to(`room_${room_id}`).emit('new_message', result.rows[0]);

    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// Admin: list all chat rooms
exports.getAllRooms = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT cr.*, u.full_name, u.email, u.profile_image
       FROM chat_rooms cr JOIN users u ON cr.user_id = u.id
       ORDER BY cr.last_message_at DESC NULLS LAST`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
