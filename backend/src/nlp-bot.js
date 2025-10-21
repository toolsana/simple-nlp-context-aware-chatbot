// backend/src/nlp-bot.js
const { NlpManager } = require('node-nlp');
const { faqDatabase } = require('./config/intents');

class NLPChatbot {
  constructor() {
    this.manager = new NlpManager({ languages: ['en'], forceNER: true });
    this.trained = false;
  }

  async train() {
    console.log('🧠 Training NLP model...');

    // Hours intent
    this.manager.addDocument('en', 'what are your hours', 'hours');
    this.manager.addDocument('en', 'when do you open', 'hours');
    this.manager.addDocument('en', 'when do you close', 'hours');
    this.manager.addDocument('en', 'what time do you open', 'hours');
    this.manager.addDocument('en', 'are you open on weekends', 'hours');
    this.manager.addDocument('en', 'business hours', 'hours');
    this.manager.addDocument('en', 'opening times', 'hours');
    this.manager.addDocument('en', 'when are you available', 'hours');

    // Location intent
    this.manager.addDocument('en', 'where are you located', 'location');
    this.manager.addDocument('en', 'what is your address', 'location');
    this.manager.addDocument('en', 'how do I find you', 'location');
    this.manager.addDocument('en', 'where is your shop', 'location');
    this.manager.addDocument('en', 'directions to your place', 'location');
    this.manager.addDocument('en', 'how do I get there', 'location');

    // Menu intent
    this.manager.addDocument('en', 'what do you serve', 'menu');
    this.manager.addDocument('en', 'tell me about your menu', 'menu');
    this.manager.addDocument('en', 'do you have food', 'menu');
    this.manager.addDocument('en', 'what drinks do you have', 'menu');
    this.manager.addDocument('en', 'coffee options', 'menu');
    this.manager.addDocument('en', 'what can I eat', 'menu');
    this.manager.addDocument('en', 'show me the menu', 'menu');

    // WiFi intent
    this.manager.addDocument('en', 'do you have wifi', 'wifi');
    this.manager.addDocument('en', 'what is the wifi password', 'wifi');
    this.manager.addDocument('en', 'can I use internet here', 'wifi');
    this.manager.addDocument('en', 'is there wifi', 'wifi');
    this.manager.addDocument('en', 'do you have internet', 'wifi');
    this.manager.addDocument('en', 'wifi access', 'wifi');

    // Add answers from FAQ database
    faqDatabase.forEach(faq => {
      this.manager.addAnswer('en', faq.id, faq.response);
    });

    // Train the model
    await this.manager.train();
    this.manager.save();
    this.trained = true;

    console.log('✅ NLP model trained successfully!');
  }

  async processMessage(message) {
    if (!this.trained) {
      await this.train();
    }

    if (!message || message.trim().length === 0) {
      return {
        answer: "Please send me a message so I can help you!",
        intent: 'empty',
        confidence: 0,
        method: 'validation'
      };
    }

    const response = await this.manager.process('en', message);

    // If confidence is too low, provide fallback
    if (response.score < 0.7) {
      return {
        answer: "I'm not quite sure what you're asking. Try asking about our hours, location, menu, or WiFi!",
        intent: response.intent || 'unknown',
        confidence: response.score,
        method: 'nlp-low-confidence'
      };
    }

    return {
      answer: response.answer,
      intent: response.intent,
      confidence: response.score,
      method: 'nlp'
    };
  }
}

module.exports = { NLPChatbot };
