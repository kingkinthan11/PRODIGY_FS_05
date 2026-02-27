-- Run in pgAdmin on socialapp_db

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  username VARCHAR(50) UNIQUE NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  bio TEXT DEFAULT '',
  avatar VARCHAR(10) DEFAULT '🧑',
  cover_color VARCHAR(20) DEFAULT '#6366f1',
  followers_count INTEGER DEFAULT 0,
  following_count INTEGER DEFAULT 0,
  posts_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS follows (
  id SERIAL PRIMARY KEY,
  follower_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  following_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(follower_id, following_id)
);

CREATE TABLE IF NOT EXISTS posts (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  content TEXT,
  image_url TEXT,
  tags TEXT[],
  likes_count INTEGER DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS likes (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, post_id)
);

CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS notifications (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  actor_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(30) NOT NULL,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed users (password: social123)
INSERT INTO users (name, username, email, password, bio, avatar, cover_color) VALUES
  ('Alice Johnson', 'alice', 'alice@social.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Love photography and travel 📸✈️', '👩', '#6366f1'),
  ('Bob Smith', 'bobsmith', 'bob@social.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Full-stack developer | Coffee addict ☕', '👨', '#f97316'),
  ('Carol White', 'carol', 'carol@social.com', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'Designer & Creative director 🎨', '👩‍💼', '#10b981')
ON CONFLICT DO NOTHING;

-- Seed posts
INSERT INTO posts (user_id, content, image_url, tags, likes_count, comments_count) VALUES
  (1, 'Just got back from an amazing trip to the mountains! The views were absolutely breathtaking 🏔️ #travel #nature #adventure', 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600', ARRAY['travel','nature','adventure'], 24, 5),
  (2, 'Shipped a new feature today! React + TypeScript + PostgreSQL stack is absolutely blazing fast. Who else loves this combo? 🚀 #coding #webdev #react', NULL, ARRAY['coding','webdev','react'], 18, 8),
  (3, 'New design system just dropped for our team. Clean, minimal, accessible. So proud of this one! 🎨 #design #ui #ux', 'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=600', ARRAY['design','ui','ux'], 31, 6),
  (1, 'Morning coffee and code ☕💻 The best way to start a productive day! What is your morning routine?', 'https://images.unsplash.com/photo-1461749280684-dccba630e2f6?w=600', ARRAY['coding','coffee','morning'], 15, 3),
  (2, 'Just finished reading "Clean Code" by Robert Martin. If you write code and haven not read it yet, stop what you are doing and go read it NOW. Game changer! 📚 #programming #books #cleancode', NULL, ARRAY['programming','books','cleancode'], 22, 11),
  (3, 'Color theory is everything in good design. The right palette can make or break your entire product. Sharing some of my favorites this week 🎨', 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=600', ARRAY['design','color','tips'], 19, 4)
ON CONFLICT DO NOTHING;

-- Seed follows
INSERT INTO follows (follower_id, following_id) VALUES
  (1, 2), (1, 3), (2, 1), (3, 1), (3, 2)
ON CONFLICT DO NOTHING;

-- Update counts
UPDATE users SET followers_count=2, following_count=2, posts_count=2 WHERE id=1;
UPDATE users SET followers_count=1, following_count=1, posts_count=2 WHERE id=2;
UPDATE users SET followers_count=2, following_count=2, posts_count=2 WHERE id=3;

-- Seed comments
INSERT INTO comments (user_id, post_id, content) VALUES
  (2, 1, 'Wow those views look incredible! Which mountain range is this?'),
  (3, 1, 'This makes me want to pack my bags right now! 😍'),
  (1, 2, 'Love this stack! We use the same at work.'),
  (3, 2, 'React + TypeScript is the way to go! 🔥'),
  (1, 3, 'This design system looks super clean!'),
  (2, 3, 'Amazing work Carol! Love the minimal approach.')
ON CONFLICT DO NOTHING;

-- Seed likes
INSERT INTO likes (user_id, post_id) VALUES
  (2, 1), (3, 1), (1, 2), (3, 2), (1, 3), (2, 3)
ON CONFLICT DO NOTHING;
