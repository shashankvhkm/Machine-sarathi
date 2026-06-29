const router = require('express').Router();
const ctrl = require('../controllers/subscriptionController');
const { auth } = require('../middleware/auth');

router.get('/plans', ctrl.getPlans);
router.get('/my', auth, ctrl.getMySubscription);
router.post('/subscribe', auth, ctrl.subscribe);
router.post('/purchase-video', auth, ctrl.purchaseVideo);

module.exports = router;
