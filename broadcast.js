const { MessageMedia } = require("whatsapp-web.js");
const fs = require("fs");
const path = require("path");

const sentListFile = path.join(__dirname, "sent_numbers.json");

function getSentList() {
  if (!fs.existsSync(sentListFile)) return [];
  return JSON.parse(fs.readFileSync(sentListFile, "utf8"));
}

function addToSentList(number) {
  const sentList = getSentList();
  if (!sentList.includes(number)) {
    sentList.push(number);
    fs.writeFileSync(sentListFile, JSON.stringify(sentList, null, 2));
  }
}

async function broadcastMessage(client, numbers, message, mediaPath = null, secondMessage = null) {
  const sentList = getSentList();
  const targetNumbers = numbers.filter(n => !sentList.includes(n));
  
  if (targetNumbers.length === 0) {
    console.log("No new numbers to message. All in broadcast_list are already in sent_numbers.json");
    return;
  }

  console.log(`Starting broadcast to ${targetNumbers.length} new contacts...`);
  
  let media = null;
  if (mediaPath) {
    media = MessageMedia.fromFilePath(mediaPath);
  }

  for (const number of targetNumbers) {
    try {
      const formattedNumber = number.includes("@c.us") ? number : `${number}@c.us`;
      console.log(`Sending broadcast to ${formattedNumber}...`);
      
      if (media) {
        await client.sendMessage(formattedNumber, media, { caption: message });
      } else {
        await client.sendMessage(formattedNumber, message);
      }

      if (secondMessage) {
        await new Promise(resolve => setTimeout(resolve, 2000));
        await client.sendMessage(formattedNumber, secondMessage);
      }

      // Mark as sent
      addToSentList(number);

      const delay = Math.floor(Math.random() * (10000 - 5000 + 1)) + 5000;
      console.log(`Waiting ${delay / 1000}s before next contact...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    } catch (error) {
      console.error(`Failed to send broadcast to ${number}:`, error.message);
    }
  }

  console.log("Broadcast complete.");
}

module.exports = { broadcastMessage };
