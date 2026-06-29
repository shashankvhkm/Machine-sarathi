const pool = require('../utils/db');

exports.getDashboard = async (req, res) => {
  try {
    const [users, products, orders, revenue, recentOrders] = await Promise.all([
      pool.query("SELECT COUNT(*) FROM users WHERE role = 'user'"),
      pool.query('SELECT COUNT(*) FROM products WHERE is_active = true'),
      pool.query('SELECT COUNT(*) FROM orders'),
      pool.query("SELECT COALESCE(SUM(total),0) as total FROM orders WHERE payment_status = 'paid'"),
      pool.query(`SELECT o.*, u.full_name, u.email FROM orders o JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC LIMIT 5`)
    ]);

    res.json({
      success: true,
      data: {
        stats: {
          totalUsers: parseInt(users.rows[0].count),
          totalProducts: parseInt(products.rows[0].count),
          totalOrders: parseInt(orders.rows[0].count),
          totalRevenue: parseFloat(revenue.rows[0].total)
        },
        recentOrders: recentOrders.rows
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const result = await pool.query(
      "SELECT id, full_name, email, phone, role, is_verified, created_at FROM users ORDER BY created_at DESC"
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, u.full_name, u.email,
       (SELECT json_agg(oi.*) FROM order_items oi WHERE oi.order_id = o.id) as items
       FROM orders o LEFT JOIN users u ON o.user_id = u.id ORDER BY o.created_at DESC`
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status, payment_status } = req.body;
    const result = await pool.query(
      'UPDATE orders SET status=$1, payment_status=COALESCE($2, payment_status), updated_at=NOW() WHERE id=$3 RETURNING *',
      [status, payment_status, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getSubscriptionPlans = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM subscription_plans ORDER BY duration_months');
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.updateSubscriptionPlan = async (req, res) => {
  try {
    const { name, price, description, features, is_active } = req.body;
    const result = await pool.query(
      'UPDATE subscription_plans SET name=$1, price=$2, description=$3, features=$4, is_active=$5 WHERE id=$6 RETURNING *',
      [name, price, description, JSON.stringify(features), is_active, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
