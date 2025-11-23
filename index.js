const { Client, GatewayIntentBits } = require("discord.js");
const axios = require("axios");
const fs = require("fs");

const config = JSON.parse(fs.readFileSync("config.json", "utf8"));

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent
    ]
});

async function getYouTubeSubs() {
    try {
        const url =
            `https://www.googleapis.com/youtube/v3/channels?part=statistics&id=${config.youtube_channel_id}&key=${config.youtube_api_key}`;
        const res = await axios.get(url);
        return res.data.items[0].statistics.subscriberCount;
    } catch {
        return null;
    }
}

async function getKickFollowers() {
    try {
        const url = `https://kick.com/api/v1/channels/${config.kick_username}`;
        const res = await axios.get(url);
        return res.data.followersCount || 0;
    } catch {
        return null;
    }
}

client.on("ready", () => {
    console.log("Bot iniciado como " + client.user.tag);
});

setInterval(async () => {
    if (!config.stats_channel) return;

    const channel = client.channels.cache.get(config.stats_channel);
    if (!channel) return;

    const yt = await getYouTubeSubs();
    const kick = await getKickFollowers();

    if (!yt || !kick) return;

    channel.setName(`YT: ${yt} | KICK: ${kick}`);
}, 60000);

client.login(config.token);
