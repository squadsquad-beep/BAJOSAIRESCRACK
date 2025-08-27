module.exports = {
  name: "ping",
  async execute(message) {
    await message.reply("Pong").then(msg => {
      setTimeout(() => {
        msg.delete().catch(() => {});
        message.delete().catch(() => {});
      }, 3000);
    });
  },
};
