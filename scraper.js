const { createObjectCsvWriter } = require("csv-writer");
const path = require("path");

async function scrapeGroupParticipants(chat) {
  if (!chat.isGroup) {
    throw new Error("This chat is not a group.");
  }

  const participants = chat.participants;
  const data = [];

  for (const part of participants) {
    // Note: Fetching contact details can be slow for large groups
    data.push({
      id: part.id._serialized,
      isAdmin: part.isAdmin,
      isSuperAdmin: part.isSuperAdmin,
    });
  }

  const csvPath = path.join(__dirname, `participants_${chat.name.replace(/\s+/g, "_")}.csv`);
  const csvWriter = createObjectCsvWriter({
    path: csvPath,
    header: [
      { id: "id", title: "WhatsApp ID" },
      { id: "isAdmin", title: "Admin" },
      { id: "isSuperAdmin", title: "Super Admin" },
    ],
  });

  await csvWriter.writeRecords(data);
  return csvPath;
}

module.exports = { scrapeGroupParticipants };
