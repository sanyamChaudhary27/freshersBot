const { Client, LocalAuth, MessageMedia } = require("whatsapp-web.js");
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

const numbersFile = path.join(__dirname, "broadcast_list.json");
const messageFile = path.join(__dirname, "initial_msg.txt");
const imageFile = path.join(__dirname, "invitation_fresher.jpeg");
const followUp = "Aara h na bro? ";

client.on("qr", (qr) => {
  console.clear();
  console.log("Scan this QR code to start outreach:");
  qrcode.generate(qr, { small: true });
});

client.on("ready", async () => {
  console.log("WhatsApp Client Ready for Interactive Outreach!");
  
  if (!fs.existsSync(numbersFile)) {
    console.error("Error: broadcast_list.json not found.");
    process.exit(1);
  }

  const students = JSON.parse(fs.readFileSync(numbersFile, "utf8"));
  const message = fs.readFileSync(messageFile, "utf8").replace("{GROUP_LINK}", process.env.GROUP_LINK || "");

  // Load sent list for logging info
  const sentList = JSON.parse(fs.readFileSync(path.join(__dirname, "sent_numbers.json"), "utf8"));
  const remaining = students.filter(n => !sentList.includes(n));
  
  console.log(`Total List Size: ${students.length}`);
  console.log(`Already Sent: ${sentList.length}`);
  console.log(`Remaining to send: ${remaining.length}`);
  console.log("Bot will now start sending remaining messages while replying to any responses.");
  console.log("-------------------------------------------------------------------------");

  await broadcastMessage(client, students, message, fs.existsSync(imageFile) ? imageFile : null, followUp);
  
  console.log("Outreach finished. Bot will remain online to handle replies. Press Ctrl+C to stop.");
});

// IMPORTANT: Enable message handler so it replies while sending
client.on("message", (msg) => {
  handleMessage(client, msg);
});

client.initialize();
