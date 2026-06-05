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

// Simpan ide bisnis
export const saveBusinessIdea = async (req, res) => {
  const { title, description, estimated_capital } = req.body;
  const user_id = req.user.id;
  if (!title || !description) {
    return res.status(400).json({ success: false, message: "Judul dan deskripsi wajib diisi." });
  }
  try {
    const [result] = await db.query(
      `INSERT INTO business_ideas (user_id, title, description, estimated_capital)
       VALUES (?, ?, ?, ?)`,
      [user_id, title, description, estimated_capital || null]
    );
    res.json({ success: true, message: "Ide bisnis berhasil disimpan.", id: result.insertId });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menyimpan ide bisnis." });
  }
};

export const getBusinessIdeas = async (req, res) => {
  const user_id = req.user.id;
  try {
    const [rows] = await db.query(
      `SELECT * FROM business_ideas WHERE user_id = ? ORDER BY created_at DESC`,
      [user_id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal mengambil data." });
  }
};

export const deleteBusinessIdea = async (req, res) => {
  const { id } = req.params;
  const user_id = req.user.id;
  try {
    await db.query(
      `DELETE FROM business_ideas WHERE id = ? AND user_id = ?`,
      [id, user_id]
    );
    res.json({ success: true, message: "Ide bisnis dihapus." });
  } catch (err) {
    res.status(500).json({ success: false, message: "Gagal menghapus." });
  }
};