import OpenAI from "openai";

import db from "../db.js";

const openai = new OpenAI({
  apiKey: process.env.GROQ_API_KEY,

  baseURL:
    "https://api.groq.com/openai/v1",
});

export const chatConsultation =
  async (req, res) => {
    try {
      const { message } = req.body;

      const completion =
        await openai.chat.completions.create({
          model:
            "llama-3.3-70b-versatile",

          messages: [
            {
              role: "system",

              content: `
Kamu adalah AI consultant bisnis.

Tugas kamu membantu user:
- ide jualan sesuai modal
- hitung untung rugi
- strategi marketing
- rekomendasi produk
- analisa bisnis UMKM

Jawab dengan bahasa Indonesia.
`,
            },

            {
              role: "user",

              content: message,
            },
          ],
        });

      const reply =
  completion.choices[0]
    .message.content;

await db.query(
  `
  INSERT INTO consultations
  (user_id, message, response)
  VALUES (?, ?, ?)
  `,
  [
    req.user.id,
    message,
    reply,
  ]
);

res.json({
  response: reply,
});

    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: error.message,
      });
    }
  };

export const getConsultations =
  async (req, res) => {
    try {
      const [rows] =
        await db.query(
          `
        SELECT * FROM consultations
        WHERE user_id = ?
        ORDER BY created_at ASC
        `,
          [req.user.id]
        );

      res.json(rows);
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  };