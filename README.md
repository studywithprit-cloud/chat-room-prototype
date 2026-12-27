# Shared lobby

Run two local terminals on Node 22. In backend run npm ci and npm test. Set MONGO_URI to a local MongoDB database and JWT_SECRET to a private random secret before npm start. In frontend run npm ci and npm run dev on localhost port 5173. Open two browser profiles and register fictional users. Each authenticated user can read all messages in this single lobby.

The backend test uses real loopback sockets with a simulated account lookup. It checks rejected unauthenticated sessions, empty messages and server-selected display names. Sessions expire after two hours. The client retains up to 100 messages in memory. Sign out on shared devices. This local prototype has no moderation or public hosting controls.

## Report rejected lobby messages to the sender

Clients can listen for message-error when the lobby rejects an empty message or one over 1,000 characters.

Sign in again after updating from an earlier build. The lobby now stores one session record. If browser storage is blocked, the session lasts until reload.
