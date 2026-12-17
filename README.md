# The Postify
### AI-Powered Social Media Management Platform

The Postify is an AI-powered social media management platform designed to help users create, manage, schedule, and publish social media content from one place.

It combines AI content generation with social media management features to make content creation easier and more efficient.

## Project Overview

The Postify provides a centralized dashboard where users can manage their posts, generate content using AI, schedule posts, and connect supported social media platforms.

## Key Features

- **User Authentication:** Secure Sign Up and Login.
- **JWT Authentication:** Token-based authentication and protected routes.
- **Dashboard:** Centralized dashboard for managing social media activities.
- **Create Posts:** Create and manage social media posts.
- **Edit Posts:** Update existing posts.
- **Content Library:** Manage saved content.
- **AI Content Generation:** Generate social media content using Google Gemini AI.
- **Post Scheduling:** Schedule posts for future publishing.
- **LinkedIn Integration:** Publish text, images, and videos to LinkedIn.
- **User Settings:** Manage user preferences and settings.
- **Profile Management:** Manage account and profile information.

## Supported Social Media Platforms

1. LinkedIn
2. Bluesky
3. Telegram

### Integration Status
- LinkedIn: Text and media publishing implemented.
- Bluesky: Integration added; API integration pending.
- Telegram: Integration added; API integration pending.

## Technologies Used

### Frontend
- React.js
- Vite
- JavaScript
- CSS

### Backend
- Node.js
- Express.js

### Database
- SQLite

### Authentication & Security
- JSON Web Tokens (JWT)
- bcrypt
- Protected Routes

### Artificial Intelligence
- Google Gemini API
- `@google/genai`

## Project Structure

```text
The Postify/
│
├── My Project/
│   ├── backend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   ├── index.html
│   ├── vite.config.js
│   └── README.md
```

*Note: The structure above represents the main project areas. Actual folders and files may vary.*

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/TasmiyaTariq/The-Postify.git
```

### 2. Open the Project Folder

```bash
cd The-Postify
cd "My Project"
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create the required `.env` file according to the project's backend configuration.

Add the required API keys and secrets, including the Gemini API key, where applicable.

**Important:** Never upload `.env` files, API keys, passwords, or database files to a public repository.

### 5. Run Frontend and Backend Together

The Postify is configured to run both the Frontend and Backend together using a single development command.

Run:

```bash
npm run dev
```

This command starts both the Frontend and Backend development servers together, according to the project's root `package.json` scripts.

You do not need to start the Frontend and Backend separately when using this configured command.

## Development Status

| Feature | Status |
|---|---|
| Sign Up / Login | Completed |
| JWT Authentication | Completed |
| Dashboard | Completed |
| Create and Edit Posts | Completed |
| Content Library | Completed |
| AI Content Generation | Completed |
| Post Scheduling | Completed |
| LinkedIn Text Publishing | Completed |
| LinkedIn Image / Video Publishing | Completed |
| User Settings | Completed |
| Profile Management | Completed |
| Bluesky API Integration | Pending |
| Telegram API Integration | Pending |
| Notifications | Pending |
| Forgot / Reset Password | Not Implemented |

## Project Purpose

The main purpose of The Postify is to simplify social media content management by bringing content creation, AI assistance, scheduling, and supported publishing capabilities into a single platform.

## Repository

GitHub: https://github.com/TasmiyaTariq/The-Postify

---

**The Postify – Create. Manage. Schedule. Publish.**
