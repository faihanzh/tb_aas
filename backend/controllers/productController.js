import db from "../db.js";
import  supabase  from "../supabase.js";

// GET /products — ambil semua produk milik user login
export const getProducts = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await db.query(
      "SELECT * FROM products WHERE user_id = ? ORDER BY created_at DESC",
      [userId]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /products/:id — detail produk
export const getProductById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const [rows] = await db.query(
      "SELECT * FROM products WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    if (!rows.length)
      return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /products — tambah produk baru (+ upload gambar opsional)
export const createProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, description, capital_price, selling_price, stock } = req.body;

    if (!name || !capital_price || !selling_price)
      return res.status(400).json({ success: false, message: "name, capital_price, dan selling_price wajib diisi" });

    let imageUrl = null;

    // Upload gambar ke Supabase Storage jika ada
    if (req.file) {
      const ext = req.file.originalname.split(".").pop();
      const fileName = `products/${userId}_${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

      if (error) return res.status(500).json({ success: false, message: "Gagal upload gambar: " + error.message });

      const { data: urlData } = supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    const [result] = await db.query(
      `INSERT INTO products (user_id, name, description, capital_price, selling_price, stock, image)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [userId, name, description || null, capital_price, selling_price, stock || 0, imageUrl]
    );

    const [newProduct] = await db.query("SELECT * FROM products WHERE id = ?", [result.insertId]);
    res.status(201).json({ success: true, message: "Produk berhasil ditambahkan", data: newProduct[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PUT /products/:id — update produk
export const updateProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { name, description, capital_price, selling_price, stock } = req.body;

    // Cek kepemilikan
    const [existing] = await db.query(
      "SELECT * FROM products WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    if (!existing.length)
      return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });

    let imageUrl = existing[0].image;

    // Ganti gambar jika ada file baru
    if (req.file) {
      const ext = req.file.originalname.split(".").pop();
      const fileName = `products/${userId}_${Date.now()}.${ext}`;
      const { error } = await supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .upload(fileName, req.file.buffer, { contentType: req.file.mimetype });

      if (error) return res.status(500).json({ success: false, message: "Gagal upload gambar: " + error.message });

      const { data: urlData } = supabase.storage
        .from(process.env.SUPABASE_BUCKET)
        .getPublicUrl(fileName);
      imageUrl = urlData.publicUrl;
    }

    await db.query(
      `UPDATE products SET name=?, description=?, capital_price=?, selling_price=?, stock=?, image=?
       WHERE id = ? AND user_id = ?`,
      [
        name || existing[0].name,
        description ?? existing[0].description,
        capital_price || existing[0].capital_price,
        selling_price || existing[0].selling_price,
        stock ?? existing[0].stock,
        imageUrl,
        id,
        userId,
      ]
    );

    const [updated] = await db.query("SELECT * FROM products WHERE id = ?", [id]);
    res.json({ success: true, message: "Produk berhasil diupdate", data: updated[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /products/:id — hapus produk
export const deleteProduct = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [existing] = await db.query(
      "SELECT * FROM products WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    if (!existing.length)
      return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });

    await db.query("DELETE FROM products WHERE id = ? AND user_id = ?", [id, userId]);
    res.json({ success: true, message: "Produk berhasil dihapus" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};