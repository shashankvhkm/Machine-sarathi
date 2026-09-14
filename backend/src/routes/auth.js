const router = require('express').Router();
const ctrl = require('../controllers/authController');
const { auth } = require('../middleware/auth');

router.post('/register', ctrl.register);
router.post('/verify-email', ctrl.verifyEmail);
router.post('/resend-code', ctrl.resendCode);
router.post('/login', ctrl.login);
router.post('/forgot-password', ctrl.forgotPassword);
router.post('/reset-password', ctrl.resetPassword);
router.get('/me', auth, ctrl.getMe);
router.post('/verify-login-otp', ctrl.verifyLoginOtp);
router.post('/register-admin', ctrl.registerAdmin);

module.exports = router;