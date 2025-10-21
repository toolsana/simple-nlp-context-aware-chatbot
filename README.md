# Simple NLP Context-Aware Chatbot

An advanced, NLP-powered chatbot with context awareness, session management, and intent recognition. Built with Node.js/Express backend using node-nlp and Next.js frontend.

> **Part of the Complete Guide:** This repository is part of the comprehensive tutorial [Build Your First FAQ Chatbot with Node.js: A Complete Beginner's Guide](https://toolsana.com/blog/nodejs-faq-chatbot-beginners-guide/)

## Features

- **Natural Language Processing** with node-nlp for intent recognition
- **Context-Aware Conversations** with session management
- **Multi-Turn Dialogues** that remember conversation history
- **Intent Recognition** for understanding user queries
- **Clean Next.js Frontend** with real-time chat interface
- **RESTful API Backend** with Express.js
- **Session Statistics** and health monitoring

## Tech Stack

**Frontend:**
- Next.js 15.5.6
- React 19.1.0
- Tailwind CSS 4

**Backend:**
- Node.js
- Express.js 5.1.0
- node-nlp 5.0.0 (Natural Language Processing)
- CORS support
- Environment variable configuration

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Basic knowledge of JavaScript
- Understanding of REST APIs (helpful)

## Project Structure

```
simple-nlp-context-aware-chatbot/
├── frontend/              # Next.js frontend application
│   ├── src/
│   │   └── app/          # Next.js app directory
│   └── package.json
├── backend/               # Express.js backend
│   ├── src/
│   │   ├── server.js     # Main server file
│   │   ├── bot.js        # Simple rule-based bot
│   │   ├── nlp-bot.js    # NLP-powered bot
│   │   └── context-bot.js # Context-aware bot (active)
│   └── package.json
├── package.json           # Root scripts
├── .gitignore
└── README.md
```

## Quick Start

### 1. Install Dependencies

From the root directory, install all dependencies:

```bash
npm run install:all
```

Or install separately:

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Configure Environment Variables

Create a `.env` file in the `backend` directory:

```bash
cd backend
```

Add the following:

```env
PORT=3001
NODE_ENV=development
```

### 3. Run the Application

From the root directory:

```bash
# Run both frontend and backend concurrently
npm run dev
```

Or run separately:

```bash
# Terminal 1 - Run backend
npm run dev:backend

# Terminal 2 - Run frontend
npm run dev:frontend
```

**Note:** The backend will train the NLP model on startup (takes a few seconds).

### 4. Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:3001
- **Health Check:** http://localhost:3001/health

## API Endpoints

### POST /chat
Send a message to the chatbot with optional user ID for session management.

**Request:**
```json
{
  "message": "What are your hours?",
  "userId": "user-123"
}
```

**Response:**
```json
{
  "answer": "We're open Monday through Friday, 9 AM to 5 PM.",
  "confidence": 0.95,
  "intent": "hours",
  "context": {
    "lastIntent": "hours",
    "turnCount": 1
  },
  "timestamp": "2025-10-21T12:00:00.000Z"
}
```

### GET /health
Check backend status and session statistics.

**Response:**
```json
{
  "status": "ok",
  "bot": "ContextAwareChatbot",
  "trained": true,
  "stats": {
    "activeSessions": 5,
    "totalMessages": 42
  }
}
```

## Bot Types

The backend includes three bot implementations. Switch between them in `backend/src/server.js`:

### 1. SimpleChatbot (Rule-Based)
```javascript
const bot = new SimpleChatbot();
```
Basic keyword matching for simple FAQ responses.

### 2. NLPChatbot (NLP-Powered)
```javascript
const bot = new NLPChatbot();
```
Uses node-nlp for intent recognition and natural language understanding.

### 3. ContextAwareChatbot (Default - NLP + Context)
```javascript
const bot = new ContextAwareChatbot();
```
Full NLP with session management, context tracking, and multi-turn conversations.

## Customization

### Adding New Intents

Edit the bot file you're using (e.g., `backend/src/context-bot.js`):

```javascript
// Add training examples
manager.addDocument('en', 'what is your refund policy', 'refund');
manager.addDocument('en', 'how do I get a refund', 'refund');

// Add response
manager.addAnswer('en', 'refund', 'Our refund policy allows returns within 30 days.');
```

### Modifying Context Behavior

In `context-bot.js`, customize session handling:

```javascript
// Adjust session timeout
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

// Add custom context tracking
session.customData = { /* your data */ };
```

## Production Build

Build the frontend for production:

```bash
npm run build:frontend
```

Start production servers:

```bash
# Start backend
npm run start:backend

# Start frontend
npm run start:frontend
```

## Deployment

### Backend Deployment (Railway/Render)

1. Connect your repository to Railway or Render
2. Set build command: `npm install`
3. Set start command: `npm start`
4. Set environment variables:
   - `PORT` (usually auto-detected)
   - `NODE_ENV=production`
5. Deploy from `backend` directory
6. Note the backend URL for frontend configuration

### Frontend Deployment (Vercel)

1. Connect repository to Vercel
2. Set framework preset: **Next.js**
3. Set root directory: `frontend`
4. Add environment variable:
   - `NEXT_PUBLIC_API_URL=https://your-backend-url.com`
5. Deploy

### Important for Production

- The NLP model trains on startup (adds ~2-5 seconds to cold starts)
- Consider pre-training and saving the model for faster startup
- Update CORS allowed origins in `backend/src/server.js`

## Advanced Features

### Session Management
Each user gets a unique session that tracks:
- Conversation history
- Last intent
- Context variables
- Turn count

### Intent Confidence
Responses include confidence scores to help you understand how well the bot understood the query.

### Fallback Handling
The bot gracefully handles unrecognized intents with helpful fallback messages.

## Troubleshooting

### NLP Model Not Training
- Check console for training logs
- Ensure node-nlp is properly installed
- Verify training data format in bot files

### Port already in use
```bash
# Windows
netstat -ano | findstr :3001
taskkill //PID <PID> //F

# Mac/Linux
lsof -ti:3001 | xargs kill
```

### CORS Errors
- Ensure backend is running
- Check allowed origins in `backend/src/server.js`
- Verify API URL in frontend configuration

### Session Not Persisting
- Sessions are stored in memory and reset on server restart
- For production, consider using Redis or a database

## Performance Tips

- Pre-train NLP model and save to file
- Implement session cleanup for inactive users
- Use Redis for distributed session storage
- Cache common responses

## Learning Path

Start with the [Simple FAQ Chatbot](../simple-faq-chatbot) if you're new to chatbots, then progress to this project for advanced features.

## License

MIT

## Contributing

Issues and pull requests are welcome!

## Resources

- [node-nlp Documentation](https://github.com/axa-group/nlp.js)
- [Next.js Docs](https://nextjs.org/docs)
- [Express.js Guide](https://expressjs.com/)
