const router = require('express').Router();
const ctrl = require('../controllers/productController');
const { adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');
const categoryCtrl = require('../controllers/categoryController');

router.get('/categories', ctrl.getCategories);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);

// Admin
router.post('/', adminAuth, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'images', maxCount: 10 }]), ctrl.create);
router.put('/:id', adminAuth, upload.fields([{ name: 'thumbnail', maxCount: 1 }, { name: 'images', maxCount: 10 }]), ctrl.update);
router.delete('/:id', adminAuth, ctrl.delete);
router.put('/categories/:id', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }]), categoryCtrl.update);
router.post('/categories', adminAuth, upload.fields([{ name: 'image', maxCount: 1 }]), categoryCtrl.create);
router.delete('/categories/:id', adminAuth, categoryCtrl.delete);

module.exports = router;
