module.exports = {
  name: "cerrar",
  async execute(message) {
    const adminRole = process.env.ADMIN_TEAM;
    if (!message.member.roles.cache.has(adminRole)) {
      return message.reply("No tenés permisos para usar este comando.").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }

    const parentId = message.channel.parentId;
    const isTicket =
      parentId === process.env.PROPERTY_CATEGORY ||
      parentId === process.env.FACTIONS_CATEGORY;

    if (!isTicket) return message.reply("Este canal no parece ser un ticket.").then(msg => {
      setTimeout(() => {
        msg.delete().catch(() => {});
        message.delete().catch(() => {});
      }, 3000);
    });

    await message.channel.send("Cerrando ticket...").then(msg => {
      setTimeout(() => {
        msg.delete().catch(() => {});
        message.delete().catch(() => {});
      }, 3000);
    });
    await message.channel.delete().catch(() => null);
  },
};
