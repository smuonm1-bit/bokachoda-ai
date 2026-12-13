
export default async function handler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  if (!apiKey) {
    return res.status(500).json({
      error: "API key সেট করা হয়নি।"
    });
  }

  try {
    const { message = "" } = req.body || {};

    if (!message.trim()) {
      return res.status(400).json({
        error: "কিছু লিখে পাঠাও।"
      });
    }

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [{
              text: "তুমি Bokachoda AI। তুমি বন্ধুত্বপূর্ণ, সম্মানজনক ও সহায়ক বাংলা AI সহকারী।"
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message }]
          }]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(response.status).json({
        error: data.error?.message || "AI সংযোগে সমস্যা হয়েছে।"
      });
    }

    const reply = data.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("") || "উত্তর পাওয়া যায়নি।";

    return res.status(200).json({ reply });

  } catch (error) {
    return res.status(500).json({
      error: "সার্ভারে সমস্যা হয়েছে।"
    });
  }
}
