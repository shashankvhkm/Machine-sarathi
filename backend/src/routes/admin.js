const router = require('express').Router();
const ctrl = require('../controllers/adminController');
const { adminAuth } = require('../middleware/auth');

router.get('/dashboard', adminAuth, ctrl.getDashboard);
router.get('/users', adminAuth, ctrl.getUsers);
router.get('/orders', adminAuth, ctrl.getAllOrders);
router.put('/orders/:id/status', adminAuth, ctrl.updateOrderStatus);

module.exports = router;
