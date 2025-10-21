// backend/src/server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { SimpleChatbot } = require('./bot');
const { NLPChatbot } = require('./nlp-bot');
const { ContextAwareChatbot } = require('./context-bot');

const app = express();

// Choose which bot to use
// const bot = new SimpleChatbot();
// const bot = new NLPChatbot();
const bot = new ContextAwareChatbot();

// Train bot on startup if needed
if (bot.train) {
  bot.train().then(() => {
    console.log('🤖 Bot ready to chat!');
  });
}

const allowedOrigins = [
  'http://localhost:3000',
  'https://your-app.vercel.app'  // Add your Vercel domain
];

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  }
}));

app.use(express.json());

app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    bot: bot.constructor.name,
    trained: bot.trained || true,
    stats: bot.getSessionStats ? bot.getSessionStats() : {}
  });
});

app.post('/chat', async (req, res) => {
  try {
    const { message, userId } = req.body;

    if (!message) {
      return res.status(400).json({
        error: 'Message is required'
      });
    }

    // Pass userId to bot for session management
    const response = bot.processMessage
      ? await bot.processMessage(message, userId)
      : await bot.processMessage(message);

    res.json({
      ...response,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error processing message:', error);
    res.status(500).json({
      error: 'Failed to process message',
      answer: 'Sorry, something went wrong. Please try again.'
    });
  }
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`✅ Chatbot backend running on http://localhost:${PORT}`);
  console.log(`📍 Health check: http://localhost:${PORT}/health`);
  console.log(`💬 Chat endpoint: POST http://localhost:${PORT}/chat`);
});
