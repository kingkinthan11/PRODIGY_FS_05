const pool = require('../config/db');

const getFeed = async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const offset = (page - 1) * limit;
  try {
    const result = await pool.query(
      `SELECT p.*, u.name, u.username, u.avatar, u.cover_color,
        EXISTS(SELECT 1 FROM likes WHERE user_id=$1 AND post_id=p.id) AS is_liked
       FROM posts p
       JOIN users u ON p.user_id = u.id
       WHERE p.user_id = $1
         OR p.user_id IN (SELECT following_id FROM follows WHERE follower_id=$1)
       ORDER BY p.created_at DESC
       LIMIT $2 OFFSET $3`,
      [req.user.id, limit, offset]
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const getExplorePosts = async (req, res) => {
  const { page = 1, limit = 12, tag } = req.query;
  const offset = (page - 1) * limit;
  try {
    let query, params;
    if (tag) {
      query = `SELECT p.*, u.name, u.username, u.avatar, u.cover_color,
        EXISTS(SELECT 1 FROM likes WHERE user_id=$1 AND post_id=p.id) AS is_liked
       FROM posts p JOIN users u ON p.user_id=u.id
       WHERE $2=ANY(p.tags) ORDER BY p.likes_count DESC LIMIT $3 OFFSET $4`;
      params = [req.user.id, tag, limit, offset];
    } else {
      query = `SELECT p.*, u.name, u.username, u.avatar, u.cover_color,
        EXISTS(SELECT 1 FROM likes WHERE user_id=$1 AND post_id=p.id) AS is_liked
       FROM posts p JOIN users u ON p.user_id=u.id
       ORDER BY p.likes_count DESC, p.created_at DESC LIMIT $2 OFFSET $3`;
      params = [req.user.id, limit, offset];
    }
    const result = await pool.query(query, params);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const createPost = async (req, res) => {
  const { content, tags } = req.body;
  const image_url = req.file ? `http://localhost:5000/uploads/${req.file.filename}` : null;
  if (!content && !image_url)
    return res.status(400).json({ message: 'Post must have content or image.' });
  try {
    const tagsArr = tags ? tags.split(',').map(t => t.trim().replace('#', '')).filter(Boolean) : [];
    const result = await pool.query(
      'INSERT INTO posts (user_id,content,image_url,tags) VALUES ($1,$2,$3,$4) RETURNING *',
      [req.user.id, content || null, image_url, tagsArr]
    );
    await pool.query('UPDATE users SET posts_count=posts_count+1 WHERE id=$1', [req.user.id]);
    const post = await pool.query(
      'SELECT p.*, u.name, u.username, u.avatar FROM posts p JOIN users u ON p.user_id=u.id WHERE p.id=$1',
      [result.rows[0].id]
    );
    res.status(201).json({ ...post.rows[0], is_liked: false });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const deletePost = async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM posts WHERE id=$1 AND user_id=$2 RETURNING id', [req.params.id, req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Post not found.' });
    await pool.query('UPDATE users SET posts_count=GREATEST(posts_count-1,0) WHERE id=$1', [req.user.id]);
    res.json({ message: 'Post deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const likePost = async (req, res) => {
  try {
    const existing = await pool.query('SELECT id FROM likes WHERE user_id=$1 AND post_id=$2', [req.user.id, req.params.id]);
    if (existing.rows.length) {
      await pool.query('DELETE FROM likes WHERE user_id=$1 AND post_id=$2', [req.user.id, req.params.id]);
      await pool.query('UPDATE posts SET likes_count=GREATEST(likes_count-1,0) WHERE id=$1', [req.params.id]);
      return res.json({ liked: false });
    }
    await pool.query('INSERT INTO likes (user_id,post_id) VALUES ($1,$2)', [req.user.id, req.params.id]);
    await pool.query('UPDATE posts SET likes_count=likes_count+1 WHERE id=$1', [req.params.id]);

    // Notification
    const post = await pool.query('SELECT user_id FROM posts WHERE id=$1', [req.params.id]);
    if (post.rows[0]?.user_id !== req.user.id) {
      await pool.query(
        'INSERT INTO notifications (user_id,actor_id,type,post_id,message) VALUES ($1,$2,$3,$4,$5)',
        [post.rows[0].user_id, req.user.id, 'like', req.params.id, `${req.user.name} liked your post`]
      );
    }
    res.json({ liked: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getComments = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT c.*, u.name, u.username, u.avatar FROM comments c JOIN users u ON c.user_id=u.id WHERE c.post_id=$1 ORDER BY c.created_at ASC',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const addComment = async (req, res) => {
  const { content } = req.body;
  if (!content?.trim()) return res.status(400).json({ message: 'Comment cannot be empty.' });
  try {
    const result = await pool.query(
      'INSERT INTO comments (user_id,post_id,content) VALUES ($1,$2,$3) RETURNING *',
      [req.user.id, req.params.id, content.trim()]
    );
    await pool.query('UPDATE posts SET comments_count=comments_count+1 WHERE id=$1', [req.params.id]);
    const comment = await pool.query(
      'SELECT c.*, u.name, u.username, u.avatar FROM comments c JOIN users u ON c.user_id=u.id WHERE c.id=$1',
      [result.rows[0].id]
    );
    // Notification
    const post = await pool.query('SELECT user_id FROM posts WHERE id=$1', [req.params.id]);
    if (post.rows[0]?.user_id !== req.user.id) {
      await pool.query(
        'INSERT INTO notifications (user_id,actor_id,type,post_id,message) VALUES ($1,$2,$3,$4,$5)',
        [post.rows[0].user_id, req.user.id, 'comment', req.params.id, `${req.user.name} commented on your post`]
      );
    }
    res.status(201).json(comment.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getFeed, getExplorePosts, createPost, deletePost, likePost, getComments, addComment };
