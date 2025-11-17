require("dotenv").config();
const fs = require("fs");
const { Client, GatewayIntentBits, Partials } = require("discord.js");
const express = require("express");
const app = express();

// Tiny web server to keep Replit awake
app.get("/", (req, res) => res.send("Bot is running"));
app.listen(3001);

// Load seen members per server
const seenMembersPath = "./seenMembers.json";
let seenMembersPerServer = {};
if (fs.existsSync(seenMembersPath)) {
  seenMembersPerServer = JSON.parse(fs.readFileSync(seenMembersPath, "utf8"));
}

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMembers,
    GatewayIntentBits.GuildMessages,
  ],
  partials: [Partials.GuildMember],
});

client.on("ready", () => {
  console.log(`Bot is online as ${client.user.tag}`);
});

// Detect new member
client.on("guildMemberAdd", async (member) => {
  const guildId = member.guild.id;
  const userId = member.user.id;

  if (!seenMembersPerServer[guildId]) seenMembersPerServer[guildId] = [];
  if (seenMembersPerServer[guildId].includes(userId)) return;

  seenMembersPerServer[guildId].push(userId);
  fs.writeFileSync(seenMembersPath, JSON.stringify(seenMembersPerServer, null, 2));

  // Your Discord ID
  const myId = "1224149310099161221";

  try {
    const me = await client.users.fetch(myId);
    await me.send(`🔔 **${member.user.tag}** joined **${member.guild.name}**`);
  } catch (err) {
    console.log("Failed to send DM:", err);
  }
});

client.login(process.env.TOKEN);
