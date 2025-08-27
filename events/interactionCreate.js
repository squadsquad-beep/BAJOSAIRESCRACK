// events/interactionCreate.js
const {
  ChannelType,
  PermissionsBitField,
  EmbedBuilder,
} = require("discord.js");

async function getNextTicketNumber(guild) {
  // buscamos el mayor número en ambas categorías
  const propCat = process.env.PROPERTY_CATEGORY;
  const facCat = process.env.FACTIONS_CATEGORY;
  const all = await guild.channels.fetch().catch(() => null);
  if (!all) return 1;

  let max = 0;
  all.forEach((ch) => {
    if (
      ch?.type === ChannelType.GuildText &&
      (ch.parentId === propCat || ch.parentId === facCat) &&
      /^ticket-\d{4}$/i.test(ch.name)
    ) {
      const n = parseInt(ch.name.slice(7), 10);
      if (!isNaN(n) && n > max) max = n;
    }
  });

  return max + 1;
}

function pad4(n) {
  return n.toString().padStart(4, "0");
}

async function createTicket(interaction, type) {
  const guild = interaction.guild;
  const user = interaction.user;

  const categoryId =
    type === "propiedades"
      ? process.env.PROPERTY_CATEGORY
      : process.env.FACTIONS_CATEGORY;

  const adminRole = process.env.ADMIN_TEAM;
  const leaderRole = process.env.LEADERSHIP;

  const next = await getNextTicketNumber(guild);
  const name = `ticket-${pad4(next)}`;

  // permisos
  const everyoneId = guild.roles.everyone.id;

  const overwrites = [
    {
      id: everyoneId,
      deny: [
        PermissionsBitField.Flags.ViewChannel,
      ],
    },
    {
      id: user.id,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.AttachFiles,
      ],
    },
    {
      id: adminRole,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
        PermissionsBitField.Flags.ManageChannels,
        PermissionsBitField.Flags.ManageMessages,
      ],
    },
    {
      id: leaderRole,
      allow: [
        PermissionsBitField.Flags.ViewChannel,
        PermissionsBitField.Flags.SendMessages,
        PermissionsBitField.Flags.ReadMessageHistory,
      ],
    },
  ];

  const topic = `ticket-owner:${user.id};num:${pad4(next)};type:${type}`;

  const channel = await guild.channels.create({
    name,
    type: ChannelType.GuildText,
    parent: categoryId,
    permissionOverwrites: overwrites,
    topic,
    reason: `ticket ${type} creado por ${user.tag}`,
  });

  const intro = new EmbedBuilder()
    .setTitle(`Ticket #${pad4(next)} — ${type === "propiedades" ? "Propiedades" : "Facciones"}`)
    .setDescription(
      `Hola ${user}, contanos tu situación con el mayor detalle posible.\n\n` +
      `> Un miembro del staff te responderá a la brevedad.\n` +
      `> Para cerrar: \`!cerrar\`` +
      `\n> Para redirigir: \`!redirigir facciones|propiedades\`` +
      `\n> Para bloquear: \`!bloquear\`` +
      `\n> Para renombrar: \`!renombrar <nombre>\``
    )
    .setColor('#74ACDF');

  await channel.send({ content: `<@${user.id}>`, embeds: [intro] });

  return channel;
}

module.exports = {
  name: "interactionCreate",
  async execute(interaction) {
    // Manejar select menu para tickets
    if (
      interaction.isStringSelectMenu() &&
      (interaction.customId === "ticket_menu" || interaction.customId === "ticket_select")
    ) {
      const tipo = interaction.values[0];
      await interaction.deferReply({ ephemeral: true });
      const ch = await createTicket(interaction, tipo);
      return interaction.editReply(`Ticket creado: ${ch}`);
    }

  },
};