// ==================== CONFIG UTAMA ====================
// Pengaturan bot Discord dan Rich Presence

module.exports = {
  "token": "",
  "richPresence": {
    "applicationId": "1504454498880458752",
    "images": {
      "largeImage": "https://e.top4top.io/p_3812groyt1.gif",
      "largeText": "large",
      "smallImage": "https://e.top4top.io/p_3812groyt1.gif",
      "smallText": "small"
    },
    "status": {
      "type": "STREAMING",
      "platform": "desktop",
      "url": "https://www.youtube.com/@ryumichin",
      "state": "test state from api",
      "name": "Ini title",
      "details": "text details"
    },
    "party": {
      "max": 999,
      "current": 444
    },
    "startTimeMinutesBefore": 52,
    "buttons": [
      {
        "label": "Label Diubah",
        "url": "https://dsc.gg/ryumichin"
      },
      {
        "label": "nama buton",
        "url": "https://dsc.gg/ryumichin"
      }
    ]
  },
  "customStatus": {
    "emoji": "🔥",
    "state": "tes"
  },
  "spotify": {
    "largeImage": "spotify:ab67706c0000bebb78dec0d9c771de5dcb6e6aad",
    "smallImage": "spotify:ab67706c0000da84df1b38307ed7745259cfcd91",
    "albumName": "[ MBG ]",
    "artistName": "Mas Bahlil Ganteng",
    "songName": "Lagu Baru",
    "songId": "0vmFuEhyHR8SbOhDFq021Y",
    "albumId": "2hhqyUa6E5IUZnjBW266Sr",
    "artistIds": "0ivrHNM8urVaCkgRX8rtKH",
    "durationSeconds": 202
  }
};
