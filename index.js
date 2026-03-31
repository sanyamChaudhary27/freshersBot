const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const { handleMessage } = require("./messageHandler");
const { scrapeGroupParticipants } = require("./scraper");
const { broadcastMessage } = require("./broadcast");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

client.on("qr", (qr) => {
  console.clear();
  console.log("Scan this QR code to authenticate:");
  qrcode.generate(qr, { small: true });
});

client.on("ready", () => {
  console.log("WhatsApp Bot is READY!");
  console.log(`My number: ${client.info.wid.user}`);
});

client.on("message", (msg) => {
  handleMessage(client, msg);
});

client.initialize();
