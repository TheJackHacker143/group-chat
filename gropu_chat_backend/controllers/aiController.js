const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

exports.predictText = async (req, res) => {

  try {

    const { text } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: `Continue this message: ${text}`
    });

    const suggestions = response.text.split("\n").slice(0,3);

    res.json({ suggestions });

  } catch (err) {

    console.log(err);
    res.json({ suggestions: [] });

  }

};

exports.smartReplies = async (req, res) => {

  try {

    const { message } = req.body;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-flash-lite-preview",
      contents: `Give 1 short chat replies for: ${message}`
    });

    const replies = response.text.split("\n").slice(0,3);

    res.json({ replies });

  } catch (err) {

    console.log(err);
    res.json({ replies: [] });

  }

};