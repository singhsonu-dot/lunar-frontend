# Lunar — AI Workspace

Lunar is a full-stack AI workspace application designed to help users interact with AI, manage conversations, and organize their work in one place.

It provides an authenticated workspace where users can create workspaces, interact with AI, access chat history, and save important conversations.

## Live Application

**Live Demo:** https://lunar-frontend-theta.vercel.app/

## Features

- **Email Authentication** — Register and log in using email and password.
- **Google Sign-In** — Authenticate using Google.
- **AI Conversations** — Interact with Google's Gemini AI.
- **Workspaces** — Organize conversations into personal workspaces.
- **Chat History** — Access previous conversations.
- **Saved Conversations** — Save important conversations for later.
- **File Uploads** — Upload supported images and documents for AI processing.
- **Responsive UI** — Interface designed for desktop and mobile devices.
- **Protected Dashboard** — Authenticated access to the workspace.

## Screenshots

### Login
![Lunar Login](pictures/login.png)

### Dashboard
![Lunar Dashboard](pictures/dashboard.png)

### AI Conversation
![AI Conversation](pictures/ai-chat.png)

### Chat History
![Chat History](pictures/chat-history.png)

### File Upload
![File Upload](pictures/file-upload.png)

### AI File Response
![AI File Response](pictures/ai-file-response.png)

### Profile & Settings
![Profile Settings](pictures/profile-setting.png)

## Tech Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- React Router
- Socket.IO Client
- Google Identity Services

## Backend

Lunar Frontend communicates with a separate backend service that handles authentication, database operations, AI processing, and other application functionality.

- **Backend Repository:** https://github.com/singhsonu-dot/lunar-backend
- **Backend API:** https://lunar-backend-sq8m.onrender.com

## Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/singhsonu-dot/lunar-frontend.git
```

Navigate to the project directory:

```bash
cd lunar-frontend
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
VITE_API_URL=http://localhost:5000
VITE_GOOGLE_CLIENT_ID=976578078526-fek91s1jpgmmovqc3lgb9ldknmikv59d.apps.googleusercontent.com
```

### Run Development Server

```bash
npm run dev
```

### Build for Production

```bash
npm run build
```

## Deployment

The frontend is deployed on Vercel.

**Live URL:** https://lunar-frontend-theta.vercel.app/

## Related Repository

- [Lunar Backend](https://github.com/singhsonu-dot/lunar-backend)

---

Built as an independent full-stack AI application project.