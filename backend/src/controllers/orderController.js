const pool = require('../utils/db');
const { verifyPaymentSignature } = require('../utils/razorpay');

const generateOrderNumber = () => 'MS-' + Date.now().toString(36).toUpperCase();

exports.create = async (req, res) => {
  const client = await pool.connect();
  try {
    const { items, address_id, razorpay_order_id, razorpay_payment_id, razorpay_signature, notes } = req.body;

    if (!address_id) return res.status(400).json({ success: false, message: 'A delivery address is required' });
    if (!verifyPaymentSignature(razorpay_order_id, razorpay_payment_id, razorpay_signature)) {
      return res.status(400).json({ success: false, message: 'Payment verification failed' });
    }

    await client.query('BEGIN');

    const addr = await client.query('SELECT * FROM addresses WHERE id = $1 AND user_id = $2', [address_id, req.user.id]);
    if (!addr.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ success: false, message: 'Address not found' }); }
    const a = addr.rows[0];
    const shipping_address = {
      full_name: a.full_name, phone: a.phone, address_line: a.address_line,
      city: a.city, state: a.state, pincode: a.pincode, country: a.country
    };

    let subtotal = 0;
    const enrichedItems = [];

    for (const item of items) {
      let row;
      if (item.item_type === 'product') {
        const r = await client.query('SELECT id, name, price, thumbnail, stock FROM products WHERE id = $1', [item.item_id]);
        row = r.rows[0];
      } else {
        const r = await client.query('SELECT id, name, price, thumbnail, stock FROM parts WHERE id = $1', [item.item_id]);
        row = r.rows[0];
      }
      if (!row) throw new Error(`Item not found: ${item.item_id}`);
      if (row.stock < item.quantity) throw new Error(`Insufficient stock for ${row.name}`);

      subtotal += row.price * item.quantity;
      enrichedItems.push({ ...item, name: row.name, price: row.price, thumbnail: row.thumbnail });
    }

    const shipping_fee = subtotal > 2000 ? 0 : 99;
    const total = subtotal + shipping_fee;
    const order_number = generateOrderNumber();

    const order = await client.query(
      `INSERT INTO orders (user_id, order_number, subtotal, shipping_fee, total, shipping_address, payment_method, payment_status, payment_reference, notes)
       VALUES ($1,$2,$3,$4,$5,$6,'razorpay','paid',$7,$8) RETURNING *`,
      [req.user.id, order_number, subtotal, shipping_fee, total, JSON.stringify(shipping_address), razorpay_payment_id, notes]
    );

    for (const item of enrichedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, item_type, item_id, name, price, quantity, thumbnail) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
        [order.rows[0].id, item.item_type, item.item_id, item.name, item.price, item.quantity, item.thumbnail]
      );
      const table = item.item_type === 'product' ? 'products' : 'parts';
      await client.query(`UPDATE ${table} SET stock = stock - $1 WHERE id = $2`, [item.quantity, item.item_id]);
    }

    await client.query('COMMIT');
    res.json({ success: true, data: order.rows[0] });
  } catch (err) {
    await client.query('ROLLBACK');
    res.status(500).json({ success: false, message: err.message });
  } finally {
    client.release();
  }
};

exports.getMyOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, 
        (SELECT json_agg(oi.*) FROM order_items oi WHERE oi.order_id = o.id) as items
       FROM orders o WHERE o.user_id = $1 ORDER BY o.created_at DESC`,
      [req.user.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getOne = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT o.*, (SELECT json_agg(oi.*) FROM order_items oi WHERE oi.order_id = o.id) as items
       FROM orders o WHERE o.id = $1 AND o.user_id = $2`,
      [req.params.id, req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};