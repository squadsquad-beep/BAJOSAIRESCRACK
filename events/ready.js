// events/ready.js
const {
  ActionRowBuilder,
  StringSelectMenuBuilder,
  EmbedBuilder,
} = require("discord.js");

module.exports = {
  name: "ready",
  once: true,
  async execute(client) {
    const channelId = process.env.TICKETS_CHANNEL;
    const channel = await client.channels.fetch(channelId).catch(() => null);
    if (!channel) return console.error("canal de tickets no encontrado");

    // ¿ya hay panel? buscamos un mensaje del bot con el título esperado
    const fetched = await channel.messages.fetch({ limit: 50 }).catch(() => null);
    const found = fetched?.find(
      (m) =>
        m.author?.id === client.user.id &&
        m.embeds?.[0]?.title === "Tickets — Bajos Aires"
    );

    if (found) return; // ya existe, no lo duplicamos

    const embed = new EmbedBuilder()
      .setTitle("Tickets — Bajos Aires")
      .setDescription(
        "Este canal está reservado únicamente para tickets relacionados con facciones y propiedades. Usalo solo para esos casos y asegurate de explicar tu situación con claridad para que el staff pueda atenderte rápido."
      )
      .setColor("#74ACDF")
      .addFields(
        {
          name: "⛳ Facciones",
          value: "Tickets relacionados con la gestión y problemas de facciones.\n",
          inline: true,
        },
        {
          name: "🏠 Propiedades",
          value: "Tickets sobre compras, ventas o problemas con propiedades.",
          inline: true,
        }
      );

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId("ticket_select")
      .setPlaceholder("Elegí el tipo de ticket...")
      .addOptions([
        {
          label: "Propiedades",
          description: "Tickets sobre propiedades",
          value: "propiedades",
          emoji: "🏠",
        },
        {
          label: "Facciones",
          description: "Tickets sobre facciones",
          value: "facciones",
          emoji: "⛳",
        },
      ]);

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await channel.send({ embeds: [embed], components: [row] });
  },
};
