# Nova AI Chatbot (Powered by Gemini API)

A full-stack, ChatGPT-inspired AI chatbot web application built with **React.js**, **Tailwind CSS**, **shadcn/ui**, **Node.js**, **Express.js**, and the official **Google Gemini API (`@google/genai`)**.

---

## Features

- **ChatGPT-Inspired Dark UI**: Clean charcoal sidebar (`#171717`) and dark chat workspace (`#212121`) with subtle borders and readable typography.
- **Real-Time Gemini AI Responses**: Powered by the official `@google/genai` SDK on a secure Express.js backend.
- **Suggested Prompts & Welcome Screen**: Quick-start prompts when starting a new conversation.
- **Conversation History & Management**: Create new chats, revisit recent conversations, delete individual chats, or clear history (persisted in `localStorage`).
- **Formatted Responses & Copy**: Clean rendering of headings, lists, inline code, and fenced code blocks with one-click copy buttons.
- **Keyboard Shortcuts**: `Enter` to send, `Shift + Enter` for a new line, and auto-resizing input textarea.
- **Global State via React Context API**: Clean state management via `ChatContext` and a custom `useChat` hook without prop drilling.
- **Rate Limiting & Validation**: `express-rate-limit` protection returning HTTP `429`, strict input validation, and clear error handling on both client and server.
- **Responsive Design**: Fixed collapsible sidebar on desktop and slide-over drawer with hamburger menu on mobile.

---

## Technology Stack

### Frontend
- **React.js 18** (with **Vite**, JavaScript)
- **Tailwind CSS**
- **shadcn/ui** components (`Button`, `Textarea`, `Tooltip`, `ScrollArea`, `DropdownMenu`, `Separator`)
- **Lucide React** icons
- **React Context API** (`useContext`)
- **Axios**

### Backend
- **Node.js** & **Express.js**
- **Google Gemini API** (`@google/genai` SDK)
- **dotenv**
- **cors**
- **express-rate-limit**

---

## Folder Structure

```text
gemini-ai-chatbot/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── button.jsx
│   │   │   │   ├── dropdown-menu.jsx
│   │   │   │   ├── scroll-area.jsx
│   │   │   │   ├── separator.jsx
│   │   │   │   ├── textarea.jsx
│   │   │   │   └── tooltip.jsx
│   │   │   ├── ChatInput.jsx
│   │   │   ├── ChatMessage.jsx
│   │   │   ├── ChatWindow.jsx
│   │   │   ├── Header.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── TypingIndicator.jsx
│   │   ├── context/
│   │   │   └── ChatContext.jsx
│   │   ├── hooks/
│   │   │   └── useChat.js
│   │   ├── lib/
│   │   │   └── utils.js
│   │   ├── services/
│   │   │   └── chatService.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── .env.example
│   ├── components.json
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   └── vite.config.js
│
├── backend/
│   ├── config/
│   │   └── gemini.js
│   ├── controllers/
│   │   └── aiController.js
│   ├── middleware/
│   │   └── rateLimiter.js
│   ├── routes/
│   │   └── aiRoutes.js
│   ├── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Prerequisites

- **Node.js** `v22+` (recommended for `@google/genai`)
- **npm** `v10+`
- A **Google Gemini API Key**

---

## How to Obtain a Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/).
2. Sign in with your Google account.
3. Click **Get API key** in the left navigation or top bar.
4. Click **Create API key** and copy the generated key.
5. Keep the key private — never commit it to GitHub or place it in frontend code.

---

## Installation Instructions

Clone the repository and install dependencies for both the backend and frontend:

```bash
git clone <your-repository-url>
cd gemini-ai-chatbot
```

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

---

## Environment Variable Setup

### 1. Backend (`backend/.env`)

Copy `backend/.env.example` to `backend/.env` and add your real Gemini API key:

```env
PORT=5000
GEMINI_API_KEY=your_actual_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
CLIENT_URL=http://localhost:5173
RATE_LIMIT_WINDOW_MINUTES=1
RATE_LIMIT_MAX_REQUESTS=20
```

> **Security Note:** `backend/.env` is listed in `.gitignore` and must never be committed. `GEMINI_API_KEY` stays strictly on the backend.

### 2. Frontend (`frontend/.env`)

Copy `frontend/.env.example` to `frontend/.env` (optional for default local setup):

```env
VITE_API_URL=http://localhost:5000
```

---

## Running the Application

### Start the Backend Server

```bash
cd backend
npm run dev
```

The Express API server starts on `http://localhost:5000`.

### Start the Frontend Development Server

Open a second terminal:

```bash
cd frontend
npm run dev
```

The React application starts on `http://localhost:5173`.

---

## API Endpoint Documentation

### Health Check

- **URL:** `GET /api/health`
- **Response (`200 OK`):**

```json
{
  "success": true,
  "status": "ok",
  "model": "gemini-3.5-flash-lite"
}
```

### Chat with Gemini AI

- **URL:** `POST /api/ai/chat`
- **Headers:** `Content-Type: application/json`
- **Request Body:**

```json
{
  "message": "Explain React hooks simply"
}
```

*(Optionally, the frontend also sends `history` as an array of `{ "role": "user" | "assistant", "content": "..." }` for multi-turn conversation context.)*

- **Success Response (`200 OK`):**

```json
{
  "success": true,
  "reply": "React hooks are special functions..."
}
```

- **Validation Error (`400 Bad Request`):**

```json
{
  "success": false,
  "error": "Message is required and cannot be empty."
}
```

- **Rate Limit Exceeded (`429 Too Many Requests`):**

```json
{
  "success": false,
  "error": "Too many requests. Limit is 20 messages per 1 minute(s). Please wait and try again."
}
```

### Quick API Test with `curl`

```bash
curl -X POST http://localhost:5000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d "{\"message\": \"Explain React hooks simply\"}"
```

---

## Screenshots

> Add screenshots of the running application here after configuring your `GEMINI_API_KEY`.

- **Welcome Screen (Desktop Dark Mode):** `docs/screenshots/welcome-desktop.png` *(placeholder)*
- **Active Chat Conversation:** `docs/screenshots/chat-conversation.png` *(placeholder)*
- **Mobile Responsive View:** `docs/screenshots/mobile-view.png` *(placeholder)*
