const { Client, LocalAuth } = require("whatsapp-web.js");
const qrcode = require("qrcode-terminal");
const fs = require("fs");
const path = require("path");
const { broadcastMessage } = require("./broadcast");
const { handleMessage } = require("./messageHandler");
require("dotenv").config();

const client = new Client({
  authStrategy: new LocalAuth(),
  puppeteer: {
    headless: true,
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
  },
});

const testNumber = [process.env.TEST_NUMBER]; // Target for test outreach
const messageFile = path.join(__dirname, "initial_msg.txt");
const imageFile = path.join(__dirname, "invitation_fresher.jpeg");
const followUp = "Aara h na bro? ";

client.on("qr", (qr) => {
  console.clear();
  console.log("Scan this QR code to start TEST outreach:");
  qrcode.generate(qr, { small: true });
});

client.on("ready", async () => {
  console.log("WhatsApp Client Ready for TEST Outreach!");
  
  const message = fs.readFileSync(messageFile, "utf8").replace("{GROUP_LINK}", process.env.GROUP_LINK || "");

  console.log(`Starting TEST outreach to ${testNumber[0]}...`);
  await broadcastMessage(client, testNumber, message, fs.existsSync(imageFile) ? imageFile : null, followUp);
  
  console.log("--------------------------------------------------");
  console.log("TEST Outreach finished. You can now reply to the bot!");
  console.log("Bot will stay active so you can test the AI conversation.");
  console.log("Press Ctrl + C whenever you want to stop.");
  console.log("--------------------------------------------------");
});

client.on("message", (msg) => {
  handleMessage(client, msg);
});

client.initialize();
