# HOC AI frontend

A responsive React + Vite chat interface for HOC AI. The frontend talks only to your backend; keep Gemini credentials and other secrets on the server.

## Requirements

- Node.js 20+
- The HOC AI backend API described below

## Install and run

```sh
npm install
cp .env.example .env
npm run dev
```

On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp`. Set `VITE_API_BASE_URL` in `.env` to the backend API base URL (for example, `http://localhost:5000/api`). Do not put API keys or other secrets in frontend environment variables.

## Build and preview

```sh
npm run build
npm run preview
```

Deploy the generated `dist/` directory to any static host configured to serve `index.html` for client-side routes. The backend must allow requests from the deployed origin.

## Backend contract

The frontend expects the following JSON shapes. Confirm these payloads and the SSE event names with the backend developer before connecting it to a different implementation.

- `GET /chats` → `{ "success": true, "chats": [{ "id": "…", "title": "…", "updatedAt": "…" }] }`
- `POST /chats` → `{ "success": true, "chat": { "id": "…", "title": "…", "updatedAt": "…" } }`
- `GET /chats/:chatId` → `{ "success": true, "chat": { "id": "…", "title": "…", "messages": [{ "id": "…", "role": "user|assistant", "content": "…", "createdAt": "…" }] } }`
- `PATCH /chats/:chatId` body → `{ "title": "…" }`; response → `{ "success": true, "chat": { "id": "…", "title": "…", "updatedAt": "…" } }`
- `DELETE /chats/:chatId` → any successful 2xx response
- `POST /chats/:chatId/messages/stream` body → `{ "message": "…" }`
- `POST /chats/:chatId/regenerate` → regenerates the latest assistant turn

Both generation endpoints return `text/event-stream` using standard SSE framing. The backend emits `start`, `token`, `done`, and `error`; token data is `{ "text": "partial answer" }`, `done` contains `{ "message": { "id": "…", "role": "assistant", "content": "complete answer" } }`, and `error` contains `{ "message": "Readable error" }`. The browser abort signal cancels the request when Stop is selected. Provider-side cancellation and billing behavior depend on the Gemini SDK/service.

## Features

- Conversation history, title search, create, rename, and confirmed delete
- Markdown, GitHub-flavored tables/lists, highlighted code, and copy actions
- Streaming responses, stop, retry, and regenerate
- Responsive sidebar drawer and desktop collapse
- Error states for network, server, rate-limit, and interrupted requests
