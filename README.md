# Chat Room Prototype

A browser chat prototype with separate login, registration and chat views.

**React · Vite · Express · Socket.IO**

## How it works

The frontend supplies routing and a socket context. The backend contains user models and authentication routes that expect a MongoDB connection.

## Run locally

Use Node.js 22 to run the frontend.

```powershell
cd frontend
npm ci
npm run dev
```

## What to check

Open the login and registration views. Trace the socket provider and API calls before connecting a test backend.

## Verification

Run from the project root.

```powershell
cd frontend
npm run build
```

## Scope and limitations

The backend dependency manifest is missing. Reconstruct it from the imports, set `MONGO_URI` and `JWT_SECRET`, and test account isolation before enabling real conversations.
