module.exports = {
  name: "renombrar",
  async execute(message, args) {
    const adminRole = process.env.ADMIN_TEAM;
    if (!message.member.roles.cache.has(adminRole)) {
      return message.reply("No tenés permisos para usar este comando.").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }

    const nuevo = args.join("-").toLowerCase();
    if (!nuevo || nuevo.length < 2) {
      return message.reply("Uso: `!renombrar <nuevo_nombre>`").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }

    try {
      await message.channel.setName(nuevo);
      return message.reply(`Canal renombrado a **${nuevo}**.`).then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    } catch (error) {
      console.error(error);
      return message.reply("No pude renombrar el canal, revisa los permisos del bot.").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }
  },
};
