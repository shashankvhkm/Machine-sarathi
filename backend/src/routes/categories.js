const router = require('express').Router();
const ctrl = require('../controllers/categoryController');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', ctrl.getAll);
router.post('/', adminAuth, upload.single('image'), ctrl.create);
router.put('/:id', adminAuth, upload.single('image'), ctrl.update);
router.delete('/:id', adminAuth, ctrl.remove);

module.exports = router;