const router = require('express').Router();
const ctrl   = require('../controllers/partReviewController');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/part/:partId', (req, res, next) => {
  const jwt = require('jsonwebtoken');
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch (_) {}
  }
  next();
}, ctrl.getByPart);

router.post('/part/:partId', auth, ctrl.create);
router.delete('/:id',        auth, ctrl.delete);
router.delete('/admin/:id',  adminAuth, ctrl.adminDelete);

module.exports = router;