const { GoogleGenAI } = require('@google/genai');

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const detectPriorityWithAI = async (reasonText, retries = 2) => {
  const prompt = `You are a leave request classifier for a company HR system.
Read the leave reason below and decide if it is "Urgent" or "Normal".

Urgent means: medical emergencies, hospitalization, accidents, death in family, critical illness, or similarly serious/time-sensitive situations.
Normal means: routine reasons like vacations, personal work, weddings, casual leave, minor issues.

Reason: "${reasonText}"

Reply with ONLY one word: either "Urgent" or "Normal". No explanation, no punctuation.`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-flash-lite-latest',
        contents: prompt,
      });

      const result = response.text.trim();

      if (result === 'Urgent' || result === 'Normal') {
        return result;
      }

      throw new Error('AI returned unexpected response: ' + result);

    } catch (error) {
      const isLastAttempt = attempt === retries;

      if (isLastAttempt) {
        throw error;
      }

      console.log(`Retrying AI request... (attempt ${attempt + 1} failed)`);
      await sleep(1000);
    }
  }
};

module.exports = { detectPriorityWithAI };