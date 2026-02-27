const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const { getProfile, updateProfile, followUser, searchUsers, getSuggestedUsers, getNotifications, markNotificationsRead } = require('../controllers/user.controller');

router.use(auth);
router.get('/search', searchUsers);
router.get('/suggested', getSuggestedUsers);
router.get('/notifications', getNotifications);
router.put('/notifications/read', markNotificationsRead);
router.put('/profile', updateProfile);
router.post('/:id/follow', followUser);
router.get('/:username', getProfile);

module.exports = router;
