const pool = require('../utils/db');
const { verifyPaymentSignature } = require('../utils/razorpay');

exports.getPlans = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscription_plans WHERE is_active = true ORDER BY duration_months');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.subscribe = async (req, res) => {
  try {
    const { plan_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const plan = await pool.query('SELECT * FROM subscription_plans WHERE id = $1 AND is_active = true', [plan_id]);
    if (!plan.rows[0]) return res.status(404).json({ success: false, message: 'Plan not found' });

    const p = plan.rows[0];
    const starts_at = new Date();
    const expires_at = new Date();
    expires_at.setMonth(expires_at.getMonth() + p.duration_months);

    await pool.query(`UPDATE user_subscriptions SET status = 'cancelled' WHERE user_id = $1 AND status = 'active'`, [req.user.id]);

    const result = await pool.query(
      `INSERT INTO user_subscriptions (user_id, plan_id, starts_at, expires_at, payment_reference)
       VALUES ($1,$2,$3,$4,$5) RETURNING *`,
      [req.user.id, plan_id, starts_at, expires_at, razorpay_payment_id]
    );

    res.json({ success: true, data: result.rows[0], message: `Subscribed to ${p.name} plan!` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.purchaseVideo = async (req, res) => {
  try {
    const { video_id, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    const video = await pool.query('SELECT * FROM videos WHERE id = $1 AND is_free = false', [video_id]);
    if (!video.rows[0]) return res.status(404).json({ success: false, message: 'Video not found' });

    const result = await pool.query(
      `INSERT INTO video_purchases (user_id, video_id, amount, payment_reference) VALUES ($1,$2,$3,$4)
       ON CONFLICT (user_id, video_id) DO NOTHING RETURNING *`,
      [req.user.id, video_id, video.rows[0].price, razorpay_payment_id]
    );

    res.json({ success: true, data: result.rows[0], message: 'Video unlocked!' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getMySubscription = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT s.*, p.name as plan_name, p.duration_months FROM user_subscriptions s
       JOIN subscription_plans p ON s.plan_id = p.id
       WHERE s.user_id = $1 AND s.status = 'active' AND s.expires_at > NOW()
       ORDER BY s.expires_at DESC LIMIT 1`,
      [req.user.id]
    );
    res.json({ success: true, data: result.rows[0] || null });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};