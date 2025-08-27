module.exports = {
  name: "redirigir",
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

    const target = (args[0] || "").toLowerCase();
    if (!["facciones", "propiedades"].includes(target)) {
      return message.reply("Uso: `!redirigir facciones|propiedades`").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }

    const currentParent = message.channel.parentId;
    const targetParent =
      target === "facciones"
        ? process.env.FACTIONS_CATEGORY
        : process.env.PROPERTY_CATEGORY;

    if (currentParent === targetParent) {
      return message.reply("El ticket ya está en esa categoría.").then(msg => {
        setTimeout(() => {
          msg.delete().catch(() => {});
          message.delete().catch(() => {});
        }, 3000);
      });
    }

    const newType = target;
    const topic = message.channel.topic || "";
    const updatedTopic = topic.replace(/type:\w+/, `type:${newType}`);

    await message.channel.setParent(targetParent, { lockPermissions: false });
    await message.channel.setTopic(updatedTopic).catch(() => null);

    return message.reply(`Ticket movido a **${target}**.`).then(msg => {
      setTimeout(() => {
        msg.delete().catch(() => {});
        message.delete().catch(() => {});
      }, 3000);
    });
  },
};
