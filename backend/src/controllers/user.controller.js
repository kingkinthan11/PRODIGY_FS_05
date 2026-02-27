const pool = require('../config/db');

const getProfile = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT u.id, u.name, u.username, u.bio, u.avatar, u.cover_color,
        u.followers_count, u.following_count, u.posts_count, u.created_at,
        EXISTS(SELECT 1 FROM follows WHERE follower_id=$1 AND following_id=u.id) AS is_following
       FROM users u WHERE u.username=$2`,
      [req.user.id, req.params.username]
    );
    if (!result.rows[0]) return res.status(404).json({ message: 'User not found.' });

    const posts = await pool.query(
      `SELECT p.*, u.name, u.username, u.avatar,
        EXISTS(SELECT 1 FROM likes WHERE user_id=$1 AND post_id=p.id) AS is_liked
       FROM posts p JOIN users u ON p.user_id=u.id
       WHERE p.user_id=$2 ORDER BY p.created_at DESC`,
      [req.user.id, result.rows[0].id]
    );
    res.json({ ...result.rows[0], posts: posts.rows });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const updateProfile = async (req, res) => {
  const { name, bio } = req.body;
  try {
    const result = await pool.query(
      'UPDATE users SET name=COALESCE($1,name), bio=COALESCE($2,bio) WHERE id=$3 RETURNING id,name,username,bio,avatar,cover_color',
      [name, bio, req.user.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const followUser = async (req, res) => {
  const targetId = parseInt(req.params.id);
  if (targetId === req.user.id) return res.status(400).json({ message: 'Cannot follow yourself.' });
  try {
    const existing = await pool.query('SELECT id FROM follows WHERE follower_id=$1 AND following_id=$2', [req.user.id, targetId]);
    if (existing.rows.length) {
      await pool.query('DELETE FROM follows WHERE follower_id=$1 AND following_id=$2', [req.user.id, targetId]);
      await pool.query('UPDATE users SET followers_count=GREATEST(followers_count-1,0) WHERE id=$1', [targetId]);
      await pool.query('UPDATE users SET following_count=GREATEST(following_count-1,0) WHERE id=$1', [req.user.id]);
      return res.json({ following: false });
    }
    await pool.query('INSERT INTO follows (follower_id,following_id) VALUES ($1,$2)', [req.user.id, targetId]);
    await pool.query('UPDATE users SET followers_count=followers_count+1 WHERE id=$1', [targetId]);
    await pool.query('UPDATE users SET following_count=following_count+1 WHERE id=$1', [req.user.id]);
    await pool.query(
      'INSERT INTO notifications (user_id,actor_id,type,message) VALUES ($1,$2,$3,$4)',
      [targetId, req.user.id, 'follow', `${req.user.name} started following you`]
    );
    res.json({ following: true });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const searchUsers = async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json([]);
  try {
    const result = await pool.query(
      `SELECT id, name, username, avatar, followers_count,
        EXISTS(SELECT 1 FROM follows WHERE follower_id=$1 AND following_id=u.id) AS is_following
       FROM users u WHERE (name ILIKE $2 OR username ILIKE $2) AND id!=$1 LIMIT 10`,
      [req.user.id, `%${q}%`]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getSuggestedUsers = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT id, name, username, avatar, followers_count,
        EXISTS(SELECT 1 FROM follows WHERE follower_id=$1 AND following_id=u.id) AS is_following
       FROM users u WHERE id!=$1
         AND id NOT IN (SELECT following_id FROM follows WHERE follower_id=$1)
       ORDER BY followers_count DESC LIMIT 5`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const getNotifications = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT n.*, u.name AS actor_name, u.avatar AS actor_avatar, u.username AS actor_username
       FROM notifications n JOIN users u ON n.actor_id=u.id
       WHERE n.user_id=$1 ORDER BY n.created_at DESC LIMIT 30`,
      [req.user.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

const markNotificationsRead = async (req, res) => {
  try {
    await pool.query('UPDATE notifications SET is_read=true WHERE user_id=$1', [req.user.id]);
    res.json({ message: 'Marked read.' });
  } catch (err) {
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { getProfile, updateProfile, followUser, searchUsers, getSuggestedUsers, getNotifications, markNotificationsRead };
