const fs = require("fs");
const path = require("path");
const { getGroqResponse } = require("./groqService");
const pLimit = require("p-limit");

const limit = pLimit(1);
const blacklistFile = path.join(__dirname, "blacklist.json");
const attendanceFile = path.join(__dirname, "attendance.json");
const historyFile = path.join(__dirname, "history.json");

function getBlacklist() {
  return JSON.parse(fs.readFileSync(blacklistFile, "utf8"));
}

function addToBlacklist(number) {
  const blacklist = getBlacklist();
  if (!blacklist.includes(number)) {
    blacklist.push(number);
    fs.writeFileSync(blacklistFile, JSON.stringify(blacklist, null, 2));
    return true;
  }
  return false;
}

function updateAttendance(number, status, name) {
  const attendance = JSON.parse(fs.readFileSync(attendanceFile, "utf8"));
  attendance[number] = { status, name, lastUpdated: new Date().toISOString() };
  fs.writeFileSync(attendanceFile, JSON.stringify(attendance, null, 2));
}

function getHistory(number) {
  const history = JSON.parse(fs.readFileSync(historyFile, "utf8"));
  return history[number] || [];
}

function saveHistory(number, history) {
  const allHistory = JSON.parse(fs.readFileSync(historyFile, "utf8"));
  allHistory[number] = history.slice(-10); // Keep last 10 messages
  fs.writeFileSync(historyFile, JSON.stringify(allHistory, null, 2));
}

async function handleMessage(client, msg) {
  const contact = await msg.getContact();
  const contactName = contact.pushname || contact.number;
  const from = msg.from;

  const blacklist = getBlacklist();
  if (blacklist.includes(from)) return;

  await limit(async () => {
    console.log(`Processing message from ${contactName}: ${msg.body}`);
    await new Promise(resolve => setTimeout(resolve, 2000));

    const history = getHistory(from);
    let response = await getGroqResponse(msg.body, contactName, history);

    // Save history
    const updatedHistory = [...history, { role: "user", content: msg.body }, { role: "assistant", content: response }];
    saveHistory(from, updatedHistory);

    // Parse status
    const statusMatch = response.match(/\[\[STATUS:(COMING|NOT_COMING|UNDECIDED)\]\]/);
    if (statusMatch) {
      const status = statusMatch[1];
      updateAttendance(from, status, contactName);
      response = response.replace(statusMatch[0], "").trim();
      console.log(`Attendance updated for ${contactName}: ${status}`);
    }

    if (response.includes("[[STOP_INTENT]]")) {
      const cleanResponse = response.replace("[[STOP_INTENT]]", "").trim();
      if (cleanResponse) await msg.reply(cleanResponse);
      addToBlacklist(from);
      await msg.reply("Theek hai bhai, ab message nahi aayega. Bye!");
      return;
    }

    await msg.reply(response);
  });
}

module.exports = { handleMessage };
