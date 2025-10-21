// backend/src/session-manager.js
class SessionManager {
  constructor() {
    this.sessions = new Map();
    this.sessionTimeout = 30 * 60 * 1000; // 30 minutes
    
    // Cleanup old sessions every 5 minutes
    setInterval(() => this.cleanupSessions(), 5 * 60 * 1000);
  }

  getSession(userId) {
    if (!this.sessions.has(userId)) {
      this.sessions.set(userId, {
        id: userId,
        context: {},
        history: [],
        createdAt: Date.now(),
        lastActivity: Date.now()
      });
    }

    const session = this.sessions.get(userId);
    session.lastActivity = Date.now();
    return session;
  }

  addToHistory(userId, userMessage, botResponse) {
    const session = this.getSession(userId);
    session.history.push({
      user: userMessage,
      bot: botResponse.answer,
      intent: botResponse.intent,
      timestamp: Date.now()
    });

    // Keep only last 10 exchanges to prevent memory issues
    if (session.history.length > 10) {
      session.history = session.history.slice(-10);
    }
  }

  setContext(userId, key, value) {
    const session = this.getSession(userId);
    session.context[key] = value;
  }

  getContext(userId, key) {
    const session = this.getSession(userId);
    return session.context[key];
  }

  clearContext(userId, key) {
    const session = this.getSession(userId);
    if (key) {
      delete session.context[key];
    } else {
      session.context = {};
    }
  }

  getHistory(userId, limit = 5) {
    const session = this.getSession(userId);
    return session.history.slice(-limit);
  }

  // Clean up old sessions periodically
  cleanupSessions() {
    const now = Date.now();
    let cleaned = 0;
    
    for (const [userId, session] of this.sessions.entries()) {
      if (now - session.lastActivity > this.sessionTimeout) {
        this.sessions.delete(userId);
        cleaned++;
      }
    }
    
    if (cleaned > 0) {
      console.log(`🧹 Cleaned up ${cleaned} inactive sessions`);
    }
  }

  getStats() {
    return {
      activeSessions: this.sessions.size,
      totalMessages: Array.from(this.sessions.values())
        .reduce((sum, session) => sum + session.history.length, 0)
    };
  }
}

module.exports = { SessionManager };
