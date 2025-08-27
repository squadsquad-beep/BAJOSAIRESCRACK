const { PermissionsBitField } = require("discord.js");

function getOwnerFromTopic(topic = "") {
  const m = topic.match(/ticket-owner:(\d{5,})/);
  return m ? m[1] : null;
}

module.exports = {
  name: "bloquear",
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

    const everyoneId = message.guild.roles.everyone.id;
    const ownerId = getOwnerFromTopic(message.channel.topic);

    await message.channel.permissionOverwrites.edit(everyoneId, {
      SendMessages: false,
    });

    await message.channel.permissionOverwrites.edit(adminRole, {
      SendMessages: true,
    });

    if (ownerId) {
      await message.channel.permissionOverwrites.edit(ownerId, {
        SendMessages: false,
      });
    }

    return message.reply("El ticket quedó bloqueado. Solo administradores pueden hablar.").then(msg => {
      setTimeout(() => {
        msg.delete().catch(() => {});
        message.delete().catch(() => {});
      }, 3000);
    });
  },
};
