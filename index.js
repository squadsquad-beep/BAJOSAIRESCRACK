require("dotenv").config();
const { Client, GatewayIntentBits, Collection } = require("discord.js");
const fs = require("fs");
const path = require("path");
const express = require('express');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildMembers,
  ],
});

client.commands = new Collection();
const prefix = "!";

// cargar comandos
const commandsPath = path.join(__dirname, "commands");
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith(".js"));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if (command.name && command.execute) {
    client.commands.set(command.name, command);
  }
}

// cargar eventos
const eventsPath = path.join(__dirname, "events");
const eventFiles = fs.readdirSync(eventsPath).filter(file => file.endsWith(".js"));

for (const file of eventFiles) {
  const event = require(path.join(eventsPath, file));
  if (event.once) {
    client.once(event.name, (...args) => event.execute(...args, client));
  } else {
    client.on(event.name, (...args) => event.execute(...args, client));
  }
}

// listener para comandos con prefijo
client.on("messageCreate", message => {
  if (!message.content.startsWith(prefix) || message.author.bot) return;

  const args = message.content.slice(prefix.length).trim().split(/ +/);
  const commandName = args.shift().toLowerCase();
  const command = client.commands.get(commandName);

  if (!command) return;

  try {
    command.execute(message, args, client);
  } catch (error) {
    console.error(error);
    message.reply("hubo un error ejecutando ese comando.");
  }
});

client.on("messageCreate", async message => {
  if (message.author.bot) return;
  if (message.channel.id !== process.env.GENERAL_CHANNEL) return;

  const adminRoleId = process.env.ADMIN_TEAM;

  // si el autor es admin, no se aplica la regla
  if (message.member.roles.cache.has(adminRoleId)) return;

  let mentionsAdmin = false;

  // revisar si menciona el rol directamente
  if (message.mentions.roles.has(adminRoleId)) {
    mentionsAdmin = true;
  }

  // revisar usuarios mencionados
  if (!mentionsAdmin) {
    for (const [_, user] of message.mentions.users) {
      const member = await message.guild.members.fetch(user.id).catch(() => null);
      if (member && member.roles.cache.has(adminRoleId)) {
        mentionsAdmin = true;
        break;
      }
    }
  }

  if (!mentionsAdmin) return;

  // eliminar mensaje y mutear usuario 5 minutos
  await message.delete().catch(() => {});
  await message.member.timeout(5 * 60 * 1000, "Mencionó admin en general").catch(() => {});

  // leer líneas desde lines.txt
  const linesRaw = fs.readFileSync(path.join(__dirname, "lines.txt"), "utf8");
  const lines = linesRaw.split("\n").map(l => l.trim()).filter(Boolean);

  // seleccionar línea random
  const randomLine = lines[Math.floor(Math.random() * lines.length)];

  // enviar mensaje mencionando al usuario culpable
  const botMessage = await message.channel.send(`<@${message.author.id}>, ${randomLine}`);

  // borrar mensaje del bot después de 10 segundos
  setTimeout(() => {
    botMessage.delete().catch(() => {});
  }, 10_000); // 10 segundos
});



// logs de inicio
client.once("ready", () => {
  console.log(`+ Conectado como '${client.user.tag}'`);
  console.log(`+ ${client.commands.size} comandos cargados.`);
  console.log(`+ ${eventFiles.length} eventos cargados.`);
});

client.login(process.env.TOKEN);

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send('pong');
});

app.listen(PORT, () => {
  console.log(`Fakeport Express escuchando en el puerto ${PORT}`);
});
