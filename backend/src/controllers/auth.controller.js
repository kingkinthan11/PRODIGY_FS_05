const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

const AVATARS = ['🧑','👩','👨','🧔','👩‍💼','👨‍💼','🧑‍💻','👩‍💻','👨‍🎨','🧑‍🎤'];
const COLORS = ['#6366f1','#f97316','#10b981','#3b82f6','#ec4899','#8b5cf6','#14b8a6'];

const generateToken = (user) =>
  jwt.sign({ id: user.id, email: user.email, name: user.name, username: user.username, avatar: user.avatar },
    process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN });

const register = async (req, res) => {
  const { name, username, email, password } = req.body;
  if (!name || !username || !email || !password)
    return res.status(400).json({ message: 'All fields required.' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters.' });
  if (!/^[a-z0-9_]+$/.test(username))
    return res.status(400).json({ message: 'Username can only contain lowercase letters, numbers, and underscores.' });
  try {
    const exists = await pool.query('SELECT id FROM users WHERE email=$1 OR username=$2', [email, username]);
    if (exists.rows.length) return res.status(409).json({ message: 'Email or username already taken.' });
    const hashed = await bcrypt.hash(password, 10);
    const avatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
    const color = COLORS[Math.floor(Math.random() * COLORS.length)];
    const result = await pool.query(
      'INSERT INTO users (name,username,email,password,avatar,cover_color) VALUES ($1,$2,$3,$4,$5,$6) RETURNING id,name,username,email,avatar',
      [name, username, email, hashed, avatar, color]
    );
    res.status(201).json({ token: generateToken(result.rows[0]), user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password)
    return res.status(400).json({ message: 'Email and password required.' });
  try {
    const result = await pool.query('SELECT * FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ message: 'Invalid credentials.' });
    res.json({ token: generateToken(user), user: { id: user.id, name: user.name, username: user.username, email: user.email, avatar: user.avatar } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error.' });
  }
};

module.exports = { register, login };
