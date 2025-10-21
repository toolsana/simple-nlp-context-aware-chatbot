// backend/src/bot.js
const { faqDatabase } = require('./config/intents');

class SimpleChatbot {
  constructor() {
    this.faqs = faqDatabase;
  }

  matchQuestion(userInput) {
    const input = userInput.toLowerCase().trim();
    
    // Check each FAQ for pattern matches
    for (const faq of this.faqs) {
      for (const pattern of faq.patterns) {
        if (input.includes(pattern)) {
          return {
            answer: faq.response,
            intent: faq.id,
            confidence: 1.0,
            method: 'pattern-matching'
          };
        }
      }
    }
    
    // No match found
    return {
      answer: "I'm not sure about that. Try asking about our hours, location, menu, or WiFi!",
      intent: 'unknown',
      confidence: 0,
      method: 'fallback'
    };
  }

  processMessage(message) {
    if (!message || message.trim().length === 0) {
      return {
        answer: "Please send me a message so I can help you!",
        intent: 'empty',
        confidence: 0,
        method: 'validation'
      };
    }

    return this.matchQuestion(message);
  }
}

module.exports = { SimpleChatbot };
