# 2-User Private Chat (WhatsApp-style)

Real-time private chat built for exactly **2 fixed users** (credentials set in `.env`, not open signup).

Stack: React + Vite + Tailwind (client), Express + Socket.io + MongoDB + Multer + Cloudinary (server).

## Features implemented

- Login only for the 2 users defined in `server/.env` (username/password + display name)
- Header shows the other person's **name** (not phone number) + **last seen / online**
- No video/voice call buttons — replaced with **Logout**
- 3-dot menu: **Delete all chats** and **Select messages to delete** — deletes happen on **both sides** in real time (Socket.io)
- WhatsApp-style bubbles: sender's own messages in green on the right, other user's in white on the left
- Single gray tick = sent, **double blue tick only after the message is actually seen**
- Press-and-hold the mic button to record a voice note (like WhatsApp), release to send; recordings upload via Multer → Cloudinary
- Image attachment (paper-clip) uploads via Multer → Cloudinary
- No emoji picker, and emoji characters are stripped from typed text
- Chat history persists in MongoDB — logging out and back in still shows the full conversation
- Real-time everything via Socket.io (messages, seen ticks, deletes, online/last-seen)

## Project structure

```
whatsapp-clone/
  server/        Express + Socket.io + MongoDB API
  client/        React + Vite + Tailwind frontend
```

## Setup

### 1. Server

```bash
cd server
cp .env.example .env
# edit .env: put your MongoDB URI, Cloudinary keys, JWT secret,
# and the 2 usernames/passwords/names for the only 2 people allowed to log in
npm install
npm run dev
```

Server runs on `http://localhost:5000`.

### 2. Client

```bash
cd client
cp .env.example .env
# VITE_SERVER_URL=http://localhost:5000 (already set by default)
npm install
npm run dev
```

Client runs on `http://localhost:5173`.

### 3. Log in

Open two browser windows (or one normal + one incognito) at `http://localhost:5173`,
log in as User 1 in one and User 2 in the other, and chat in real time.

## Notes

- MongoDB Atlas free tier works fine for `MONGO_URI`.
- Cloudinary free tier works fine for image + voice note storage — sign up at cloudinary.com and copy Cloud Name / API Key / API Secret into `server/.env`.
- Since there are only ever 2 users, the app doesn't have a contacts list / user search — it's a dedicated 1-to-1 chat screen.
- To add JWT auth expiry handling on the frontend (auto-logout on 401), you can extend `client/src/api.js`'s response interceptor if needed.
