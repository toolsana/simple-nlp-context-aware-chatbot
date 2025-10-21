// backend/src/config/intents.js
const faqDatabase = [
  {
    id: 'hours',
    patterns: ['hours', 'open', 'close', 'when', 'timing', 'schedule'],
    response: "We're open Monday-Friday 7am-7pm, Saturday-Sunday 8am-6pm!"
  },
  {
    id: 'location',
    patterns: ['location', 'address', 'where', 'find you', 'directions'],
    response: 'Find us at 123 Coffee Lane, Downtown. Look for the blue awning!'
  },
  {
    id: 'menu',
    patterns: ['menu', 'drinks', 'coffee', 'food', 'eat', 'beverage'],
    response: 'We serve espresso drinks, pour-overs, pastries, and sandwiches. Our specialty is the honey lavender latte!'
  },
  {
    id: 'wifi',
    patterns: ['wifi', 'password', 'internet', 'connection'],
    response: 'Free WiFi! Password is: BrewedAwakening2025'
  }
];

module.exports = { faqDatabase };
