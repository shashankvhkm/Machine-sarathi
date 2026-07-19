const router = require('express').Router();
const ctrl = require('../controllers/videoController');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

const optionalAuth = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return next();
  const jwt = require('jsonwebtoken');
  const pool = require('../utils/db');
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    pool.query('SELECT id, role FROM users WHERE id = $1', [decoded.id]).then(r => {
      req.user = r.rows[0];
      next();
    }).catch(() => next());
  } catch { next(); }
};

router.get('/product/:productId', ctrl.getByProduct);
router.get('/category/:slug', ctrl.getByCategory);
router.get('/:id/related', ctrl.getRelated);
router.get('/:id/stream', ctrl.stream); // token-gated, see videoController.stream
router.post('/:id/react', auth, ctrl.react);
router.get('/:id', optionalAuth, ctrl.getOne);
router.get('/', ctrl.getAllVideos);
router.post('/purchase', auth, ctrl.purchaseVideo);


// Admin
router.post('/', adminAuth, upload.fields([{ name: 'video', maxCount: 1 }, { name: 'thumbnail', maxCount: 1 }]), ctrl.create);
router.put(
  '/:id',
  adminAuth,
  upload.fields([
    { name: 'video', maxCount: 1 },
    { name: 'thumbnail', maxCount: 1 }
  ]),
  ctrl.update
);
router.delete('/:id', adminAuth, ctrl.delete);

module.exports = router;