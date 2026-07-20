const router = require('express').Router();
const { auth } = require('../middleware/auth');

router.get('/plans', ctrl.getPlans);
router.post('/subscribe', auth, ctrl.subscribe);
router.post('/purchase-video', auth, ctrl.purchaseVideo);

module.exports = router;
