// parts.js
const router = require('express').Router();
const ctrl = require('../controllers/partController');
const { adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/product/:productId', ctrl.getByProduct);
router.get('/category/:slug', ctrl.getByCategory);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', adminAuth, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'images', maxCount: 10 }]), ctrl.create);
router.put('/:id', adminAuth, ctrl.update);
router.delete('/:id', adminAuth, ctrl.delete);

module.exports = router;