import { Client, GatewayIntentBits, Partials } from "discord.js";
import express from "express";
import cors from "cors";

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildPresences,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent
  ],
  partials: [Partials.Message, Partials.Channel, Partials.GuildMember]
});

let stats = {
  members: 0,
  messages: 0,
  deletedMessages: 0,
  editedMessages: 0,
  joins: 0,
  leaves: 0
};

client.once("ready", async () => {
  console.log(`Bot connecté : ${client.user.tag}`);

  const guild = await client.guilds.fetch(process.env.GUILD_ID);
  stats.members = guild.memberCount;
});

client.on("guildMemberAdd", member => {
  stats.joins++;
  stats.members++;
});

client.on("guildMemberRemove", member => {
  stats.leaves++;
  stats.members--;
});

client.on("messageCreate", message => {
  if (message.author.bot) return;
  stats.messages++;
});

client.on("messageDelete", () => {
  stats.deletedMessages++;
});

client.on("messageUpdate", () => {
  stats.editedMessages++;
});

client.login(process.env.DISCORD_BOT_TOKEN);

const app = express();
app.use(cors());

app.get("/stats", (req, res) => {
  res.json(stats);
});

app.listen(process.env.PORT || 3000, () => {
  console.log("API active");
});
