const { getRazorpay } = require('../utils/razorpay');

// Creates a Razorpay order. The frontend uses this order_id to open Razorpay Checkout.
// amount is in rupees (we convert to paise here so callers never have to think about it).
exports.createOrder = async (req, res) => {
  try {
    const { amount, receipt } = req.body;
    const rupees = parseFloat(amount);
    if (!rupees || rupees <= 0) return res.status(400).json({ success: false, message: 'Invalid amount' });

    const razorpay = getRazorpay();
    const order = await razorpay.orders.create({
      amount: Math.round(rupees * 100), // paise
      currency: 'INR',
      receipt: receipt || `rcpt_${Date.now()}`,
      notes: { user_id: req.user.id }
    });

    res.json({
      success: true,
      data: {
        order_id: order.id,
        amount: order.amount,
        currency: order.currency,
        key_id: process.env.RAZORPAY_KEY_ID
      }
    });
  } catch (err) {
  console.error('createOrder error:', err.message);
  res.status(500).json({ success: false, message: err.message || 'Could not create payment order' });
}
};