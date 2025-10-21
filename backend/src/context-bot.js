// backend/src/context-bot.js
// Add at the top
const { FallbackHandler } = require('./fallback-handler');

class ContextAwareChatbot {
  constructor() {
    this.manager = new NlpManager({ languages: ['en'], forceNER: true });
    this.sessions = new SessionManager();
    this.fallbackHandler = new FallbackHandler();
    this.trained = false;
  }

  async processMessage(message, userId) {
    if (!this.trained) {
      await this.train();
    }

    if (!userId) {
      userId = 'anonymous';
    }

    // Validate input
    const validation = this.fallbackHandler.validateInput(message);
    if (!validation.valid) {
      return {
        answer: validation.error,
        intent: 'validation_error',
        confidence: 0,
        method: 'validation'
      };
    }

    try {
      const session = this.sessions.getSession(userId);
      const response = await this.manager.process('en', message);

      let answer = response.answer;
      let intent = response.intent;
      let confidence = response.score;

      // Handle follow-ups (same as before)
      if (intent === 'hours.followup') {
        const lastIntent = this.sessions.getContext(userId, 'lastIntent');
        if (lastIntent !== 'hours') {
          answer = "I'm not sure what you're asking about. Could you be more specific?";
          confidence = 0.3;
        }
      }

      // If confidence is low, track attempts and use fallback
      if (confidence < 0.7) {
        let lowConfidenceCount = this.sessions.getContext(userId, 'lowConfidenceCount') || 0;
        lowConfidenceCount++;
        this.sessions.setContext(userId, 'lowConfidenceCount', lowConfidenceCount);

        const fallback = this.fallbackHandler.handleLowConfidence(
          message,
          this.sessions.getHistory(userId, 3),
          lowConfidenceCount - 1
        );

        return {
          ...fallback,
          intent: intent || 'unknown',
          confidence,
          method: 'fallback'
        };
      } else {
        // Reset low confidence counter on successful match
        this.sessions.setContext(userId, 'lowConfidenceCount', 0);
      }

      // Store context
      if (intent && confidence >= 0.7) {
        this.sessions.setContext(userId, 'lastIntent', intent);
      }

      const responseObj = {
        answer,
        intent,
        confidence,
        method: 'nlp-with-context',
        conversationLength: session.history.length
      };

      this.sessions.addToHistory(userId, message, responseObj);
      return responseObj;

    } catch (error) {
      return this.fallbackHandler.handleError(error, { userId, message });
    }
  }
}
