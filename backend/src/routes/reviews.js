const router = require('express').Router();
const ctrl   = require('../controllers/reviewController');
const { auth, adminAuth } = require('../middleware/auth');

// Public read (auth optional — enriches myReview field when logged in)
router.get('/product/:productId', (req, res, next) => {
  // Optionally attach user without hard-failing
  const jwt = require('jsonwebtoken');
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = decoded;
    } catch (_) {}
  }
  next();
}, ctrl.getByProduct);

// Authenticated user actions
router.post('/product/:productId', auth, ctrl.create);
router.delete('/:id',             auth, ctrl.delete);

// Admin
router.delete('/admin/:id', adminAuth, ctrl.adminDelete);

module.exports = router;