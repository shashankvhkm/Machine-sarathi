const router = require('express').Router();
const ctrl = require('../controllers/chatController');
const { auth, adminAuth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/room', auth, ctrl.getOrCreateRoom);
router.get('/rooms', adminAuth, ctrl.getAllRooms);
router.get('/rooms/:roomId/messages', auth, ctrl.getMessages);
router.post('/send', auth, upload.single('attachment'), ctrl.sendMessage);

module.exports = router;
