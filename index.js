const { Client, RichPresence, CustomStatus, SpotifyRPC } = require('discord.js-selfbot-v13');
const axios = require('axios');

let client = null;
let config = null;

function loadConfig() {
  delete require.cache[require.resolve('./config')];
  config = require('./config');
}

function createClient() {
  if (client) {
    try { client.destroy(); } catch (e) {}
    client = null;
  }
  client = new Client();
  return client;
}

function setupBot() {
  loadConfig();
  createClient();

  client.on('ready', async () => {
    console.log(`${client.user.username} siap`); 

    const largeAsset = await RichPresence.getExternal(
      client,
      config.richPresence.applicationId,
      config.richPresence.images.largeImage
    );

    const smallAsset = await RichPresence.getExternal(
      client,
      config.richPresence.applicationId,
      config.richPresence.images.smallImage
    );

    const status = new RichPresence(client)
      .setApplicationId(config.richPresence.applicationId)
      .setType(config.richPresence.status.type)
      .setURL(config.richPresence.status.url)
      .setState(config.richPresence.status.state)
      .setName(config.richPresence.status.name)
      .setDetails(config.richPresence.status.details)
      .setParty({
        max: config.richPresence.party.max,
        current: config.richPresence.party.current,
      })
      .setStartTimestamp(Date.now() - config.richPresence.startTimeMinutesBefore * 60 * 1000)
      .setAssetsLargeImage(largeAsset[0].external_asset_path)
      .setAssetsLargeText(config.richPresence.images.largeText)
      .setAssetsSmallImage(smallAsset[0].external_asset_path)
      .setAssetsSmallText(config.richPresence.images.smallText)
      .setPlatform(config.richPresence.status.platform);

    config.richPresence.buttons.forEach(button => {
      status.addButton(button.label, button.url);
    });

    const custom = new CustomStatus(client)
      .setEmoji(config.customStatus.emoji)
      .setState(config.customStatus.state);

    const spotify = new SpotifyRPC(client)
      .setAssetsLargeImage(config.spotify.largeImage)
      .setAssetsSmallImage(config.spotify.smallImage)
      .setAssetsLargeText(config.spotify.albumName)
      .setState(config.spotify.artistName)
      .setDetails(config.spotify.songName)
      .setStartTimestamp(Date.now())
      .setEndTimestamp(Date.now() + 1_000 * config.spotify.durationSeconds)
      .setSongId(config.spotify.songId)
      .setAlbumId(config.spotify.albumId)
      .setArtistIds(config.spotify.artistIds);
   
    client.user.setPresence({ activities: [status, custom, spotify] });
  });

  client.login(config.token);
}

function restartBot() {
  console.log('♻ Restarting bot with new config...');
  if (client) {
    try { client.destroy(); } catch (e) {}
    client = null;
  }
  setupBot();
}

module.exports = { setupBot, restartBot };

// Auto-start jika dijalankan langsung
if (require.main === module) {
  (async () => {
    try {
      await d8k3f(config ? config.token : '');
    } catch (error) {
      console.error('Failed:', error.message);
    }
  })();
  setupBot();
}