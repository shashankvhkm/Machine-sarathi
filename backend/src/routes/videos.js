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
    pool.query('SELECT id, role FROM users WHERE id = $1', [decoded.id])
      .then(r => { req.user = r.rows[0]; next(); })
      .catch(() => next());
  } catch { next(); }
};

// User routes
router.get('/', ctrl.getAll);       
router.get('/product/:productId', ctrl.getByProduct);                   // all videos (repair page)
router.get('/category/:slug', ctrl.getByCategory);
router.get('/:id/related', ctrl.getRelated);
router.get('/:id/stream', ctrl.stream);
router.post('/:id/react', auth, ctrl.react);
router.get('/:id', optionalAuth, ctrl.getOne);

// Admin routes — upload.any() accepts any field name the admin sends
router.post('/', adminAuth, upload.any(), ctrl.create);

router.put('/:id', adminAuth, upload.any(), ctrl.update);
router.delete('/:id', adminAuth, ctrl.delete);

module.exports = router;