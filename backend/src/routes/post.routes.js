const router = require('express').Router();
const auth = require('../middleware/auth.middleware');
const upload = require('../middleware/upload.middleware');
const { getFeed, getExplorePosts, createPost, deletePost, likePost, getComments, addComment } = require('../controllers/post.controller');

router.use(auth);
router.get('/feed', getFeed);
router.get('/explore', getExplorePosts);
router.post('/', upload.single('image'), createPost);
router.delete('/:id', deletePost);
router.post('/:id/like', likePost);
router.get('/:id/comments', getComments);
router.post('/:id/comments', addComment);

module.exports = router;
