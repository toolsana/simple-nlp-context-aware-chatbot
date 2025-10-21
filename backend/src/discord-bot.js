// backend/src/discord-bot.js
const { Client, GatewayIntentBits } = require('discord.js');
const { ContextAwareChatbot } = require('./context-bot');

class DiscordBot {
  constructor() {
    this.client = new Client({
      intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
      ]
    });

    this.chatbot = new ContextAwareChatbot();
  }

  async start() {
    // Train the chatbot
    await this.chatbot.train();
    console.log('🤖 Discord bot chatbot trained');

    // Set up Discord event listeners
    this.client.once('ready', () => {
      console.log(`✅ Discord bot logged in as ${this.client.user.tag}`);
    });

    this.client.on('messageCreate', async (message) => {
      // Ignore messages from bots
      if (message.author.bot) return;

      // Only respond to mentions or DMs
      if (!message.mentions.has(this.client.user) && message.guild) return;

      try {
        // Show typing indicator
        await message.channel.sendTyping();

        // Get bot response using Discord user ID as session ID
        const response = await this.chatbot.processMessage(
          message.content.replace(`<@${this.client.user.id}>`, '').trim(),
          message.author.id
        );

        // Send response
        await message.reply({
          content: response.answer,
          allowedMentions: { repliedUser: false }
        });

      } catch (error) {
        console.error('Error processing Discord message:', error);
        await message.reply('Sorry, I encountered an error processing your message.');
      }
    });

    // Login to Discord
    await this.client.login(process.env.DISCORD_TOKEN);
  }
}

// Start the Discord bot if this file is run directly
if (require.main === module) {
  const bot = new DiscordBot();
  bot.start().catch(console.error);
}

module.exports = { DiscordBot };
