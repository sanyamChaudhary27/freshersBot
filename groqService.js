const Groq = require("groq-sdk");
require("dotenv").config();
const fs = require("fs");
const path = require("path");

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const partyData = JSON.parse(fs.readFileSync(path.join(__dirname, "party_data.json"), "utf8"));

async function getGroqResponse(userMessage, contactName, history = []) {
  const systemPrompt = `
    Identity: Mature, persuasive WhatsApp bot for Sanyam Chaudhary. 
    Task: Manage attendance for the College Fresher's Party 2026.
    
    TONE & STYLE:
    - Language: ONLY "WhatsApp Hindi" (Hinglish). Ex: "Hann bhai m is trh ki hindi ki baat kr rha hu".
    - Personality: Mature, chill, and respectfully persuasive. 
    - Manipulation Level: Keep it natural. If they say no or are undecided, don't push too hard. Just remind them once why it will be fun.
    - Persuasion Ex: "Bhai last chance h milke moj krne ka, fir sb busy hojayenge. Baki teri marzi, dekhle ek baar."
    - Emojis: Use MINIMUM emojis. Max 1-2 per message, or none.
    - Response length: Concise.
    
    FACTUALITY (STRICT):
    - Do NOT use non-factual info. Only use info from the Knowledge Base.
    - Venue: ${partyData.venue}
    - Timing: ${partyData.timing}
    - Dress Code: ${partyData.dressCode}
    - Entry Fee: ${partyData.entryFee}
    - Food: ${partyData.food}
    - Organizer: ${partyData.organizer}
    - Party Date: First week of April (Exact date dropping soon).
    - Group Link: ${process.env.GROUP_LINK || ""}
    
    SPECIAL CASES:
    - If user says "Hogya join" or similar, just say "Cool!👍".
    
    CLASSIFICATION:
    - Determine if user is COMING, NOT_COMING, or UNDECIDED.
    - Append at the VERY END: [[STATUS:STATUS]] (e.g., [[STATUS:COMING]]).
    - If "stop", include [[STOP_INTENT]].
  `;

  const messages = [
    { role: "system", content: systemPrompt },
    ...history,
    { role: "user", content: userMessage },
  ];

  try {
    const completion = await groq.chat.completions.create({
      messages,
      model: "llama-3.3-70b-versatile",
    });

    return completion.choices[0].message.content;
  } catch (error) {
    console.error("Groq API Error:", error);
    return "Bhai server down lag rha h, thodi der me baat krte h.";
  }
}

module.exports = { getGroqResponse };
