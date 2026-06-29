const router = require('express').Router();
const ctrl = require('../controllers/profileController');
const { auth } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.put('/update', auth, upload.single('profile_image'), ctrl.update);
router.get('/favourites', auth, ctrl.getFavourites);
router.post('/favourites/toggle', auth, ctrl.toggleFavourite);
router.get('/history', auth, ctrl.getHistory);

module.exports = router;
