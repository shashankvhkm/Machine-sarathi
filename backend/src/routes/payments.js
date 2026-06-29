const router = require('express').Router();
const ctrl = require('../controllers/paymentController');
const { auth } = require('../middleware/auth');

router.post('/create-order', auth, ctrl.createOrder);

module.exports = router;