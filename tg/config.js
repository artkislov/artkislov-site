/* ============================================================
   artkislov – Telegram settings. Edit ONLY this file.
   ============================================================ */
window.ARTK = {
  // Set to true when the bot and channel exist: then the site shows
  // the "Play in Telegram" buttons and the channel link.
  LIVE: true,
  // Bot username WITHOUT @ (made in @BotFather, must end in "bot")
  BOT: "artkislov_games_bot",
  // Public channel username WITHOUT @
  CHANNEL: "artkislov_games",
  // Address of the payment server (Cloudflare Worker), no trailing slash.
  // Leave EMPTY until the worker is deployed: then no paid buttons are shown.
  API: "https://artkislov-pay.artkislov.workers.dev",
  // Mini App short names, as given in @BotFather /newapp
  APPS: { hub: "play", fruit: "fruit", balls: "balls", swat: "swat" },
  // Prices in Telegram Stars (must match worker/worker.js)
  PRODUCTS: {
    revive_fruit: { stars: 15 },
    revive_balls: { stars: 15 },
    revive_swat:  { stars: 15 },
    support_25:   { stars: 25 },
    support_100:  { stars: 100 }
  }
};
