// backend/src/fallback-handler.js
class FallbackHandler {
  constructor() {
    this.maxAttempts = 3;
    this.commonQuestions = [
      { text: "What are your hours?", intent: "hours" },
      { text: "Where are you located?", intent: "location" },
      { text: "What's on the menu?", intent: "menu" },
      { text: "Do you have WiFi?", intent: "wifi" }
    ];
  }

  handleLowConfidence(message, sessionHistory, attemptCount = 0) {
    // First fallback: Suggest similar questions
    if (attemptCount === 0) {
      return {
        answer: "I'm not quite sure what you're asking. Here are some things I can help with:",
        suggestions: this.commonQuestions.map(q => q.text),
        fallbackLevel: 1
      };
    }

    // Second fallback: Show specific topics
    if (attemptCount === 1) {
      return {
        answer: "I can answer questions about:",
        options: [
          { label: "⏰ Business Hours", value: "hours" },
          { label: "📍 Location & Directions", value: "location" },
          { label: "☕ Menu & Drinks", value: "menu" },
          { label: "📶 WiFi Information", value: "wifi" }
        ],
        fallbackLevel: 2
      };
    }

    // Third fallback: Offer human support
    return {
      answer: "I'm having trouble understanding your question. Would you like to speak with someone? You can email us at support@coffeeshop.com or call (555) 123-4567 during business hours.",
      action: 'HUMAN_HANDOFF',
      fallbackLevel: 3
    };
  }

  handleError(error, context) {
    console.error('Bot error:', error);

    // Return user-friendly error message
    return {
      answer: "I'm having a technical issue right now. Please try again in a moment, or contact us directly if this persists.",
      error: true,
      errorType: error.name,
      fallbackLevel: 'error'
    };
  }

  validateInput(message) {
    if (!message || typeof message !== 'string') {
      return {
        valid: false,
        error: "Please send a text message."
      };
    }

    if (message.trim().length === 0) {
      return {
        valid: false,
        error: "Your message appears to be empty. Please type something!"
      };
    }

    if (message.length > 1000) {
      return {
        valid: false,
        error: "Your message is too long. Please keep it under 1000 characters."
      };
    }

    return { valid: true };
  }
}

module.exports = { FallbackHandler };
