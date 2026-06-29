const router = require('express').Router();
const ctrl = require('../controllers/orderController');
const { auth } = require('../middleware/auth');

router.post('/', auth, ctrl.create);
router.get('/my', auth, ctrl.getMyOrders);
router.get('/:id', auth, ctrl.getOne);

module.exports = router;
