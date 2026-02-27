# ✨ Vibe — Social Media Platform | Task 05

> Prodigy Infotech Full Stack Internship | Task 05

A complete full-stack social media platform with posts, likes, comments, follow system, notifications, and image uploads.

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, React Router v6, Axios |
| Backend | Node.js, Express.js, Multer |
| Database | PostgreSQL |
| Auth | JWT + bcryptjs |
| File Upload | Multer (local storage) |

---

## ✨ Features

- ✅ **User Profiles** — Avatar, bio, followers/following counts
- ✅ **Create Posts** — Text + image posts with hashtags
- ✅ **News Feed** — Posts from followed users
- ✅ **Like Posts** — Toggle likes with live count
- ✅ **Comments** — Comment on any post
- ✅ **Follow/Unfollow** — Follow other users
- ✅ **Explore Page** — Trending posts, filter by hashtag
- ✅ **Notifications** — Likes, comments, follows
- ✅ **Search Users** — Find users by name or username
- ✅ **Edit Profile** — Update name and bio
- ✅ **Image Uploads** — Upload photos to posts
- ✅ **Suggested Users** — Discover new people to follow

---

## ⚙️ Local Setup

### 1. Database
Open pgAdmin → create `socialapp_db` → run `backend/src/config/migrate.sql`

### 2. Backend
```bash
cd backend
npm install
# Edit .env → set DB_PASSWORD
npm run dev
```
> Runs on http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
> Runs on http://localhost:5173

---

## 🔐 Demo Accounts (password: social123)

| Name | Email | Username |
|------|-------|----------|
| Alice Johnson | alice@social.com | alice |
| Bob Smith | bob@social.com | bobsmith |
| Carol White | carol@social.com | carol |

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register |
| POST | /api/auth/login | Login |

### Posts
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/posts/feed | User feed |
| GET | /api/posts/explore | Explore/trending |
| POST | /api/posts | Create post |
| DELETE | /api/posts/:id | Delete post |
| POST | /api/posts/:id/like | Like/unlike |
| GET | /api/posts/:id/comments | Get comments |
| POST | /api/posts/:id/comments | Add comment |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/users/search | Search users |
| GET | /api/users/suggested | Suggested users |
| GET | /api/users/notifications | Notifications |
| PUT | /api/users/profile | Update profile |
| POST | /api/users/:id/follow | Follow/unfollow |
| GET | /api/users/:username | Get profile |
