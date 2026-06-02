import db from "../db.js";

// POST /sales — catat penjualan, otomatis hitung profit
export const createSale = async (req, res) => {
  try {
    const userId = req.user.id;
    const { product_id, quantity } = req.body;

    if (!product_id || !quantity || quantity <= 0)
      return res.status(400).json({ success: false, message: "product_id dan quantity wajib diisi" });

    // Ambil data produk
    const [products] = await db.query(
      "SELECT * FROM products WHERE id = ? AND user_id = ?",
      [product_id, userId]
    );
    if (!products.length)
      return res.status(404).json({ success: false, message: "Produk tidak ditemukan" });

    const product = products[0];

    // Cek stok cukup
    if (product.stock < quantity)
      return res.status(400).json({
        success: false,
        message: `Stok tidak cukup. Stok tersedia: ${product.stock}`,
      });

    // Hitung nilai transaksi
    const total_capital = product.capital_price * quantity;
    const total_sale = product.selling_price * quantity;
    const total_profit = total_sale - total_capital;

    // Simpan transaksi penjualan
    const [result] = await db.query(
      `INSERT INTO sales (user_id, product_id, quantity, total_capital, total_sale, total_profit)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, product_id, quantity, total_capital, total_sale, total_profit]
    );

    // Kurangi stok produk
    await db.query(
      "UPDATE products SET stock = stock - ? WHERE id = ?",
      [quantity, product_id]
    );

    const [newSale] = await db.query(
      `SELECT s.*, p.name AS product_name FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: "Penjualan berhasil dicatat",
      data: newSale[0],
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /sales — riwayat semua penjualan user
export const getSales = async (req, res) => {
  try {
    const userId = req.user.id;
    const { limit = 20, offset = 0, product_id } = req.query;

    let query = `
      SELECT s.*, p.name AS product_name, p.image AS product_image
      FROM sales s
      JOIN products p ON s.product_id = p.id
      WHERE s.user_id = ?
    `;
    const params = [userId];

    if (product_id) {
      query += " AND s.product_id = ?";
      params.push(product_id);
    }

    query += " ORDER BY s.created_at DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /sales/summary — ringkasan keuangan (untuk dashboard)
export const getSalesSummary = async (req, res) => {
  try {
    const userId = req.user.id;
    const { period } = req.query; // "today" | "week" | "month" | "year" | default: all-time

    let dateFilter = "";
    if (period === "today") dateFilter = "AND DATE(s.created_at) = CURDATE()";
    else if (period === "week") dateFilter = "AND s.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
    else if (period === "month") dateFilter = "AND MONTH(s.created_at) = MONTH(NOW()) AND YEAR(s.created_at) = YEAR(NOW())";
    else if (period === "year") dateFilter = "AND YEAR(s.created_at) = YEAR(NOW())";

    // Total keseluruhan
    const [summary] = await db.query(
      `SELECT
         COALESCE(SUM(total_sale), 0)     AS total_pemasukan,
         COALESCE(SUM(total_capital), 0)  AS total_pengeluaran,
         COALESCE(SUM(total_profit), 0)   AS total_profit,
         COUNT(*)                          AS total_transaksi
       FROM sales s
       WHERE s.user_id = ? ${dateFilter}`,
      [userId]
    );

    // Tren per bulan (6 bulan terakhir)
    const [monthly] = await db.query(
      `SELECT
         DATE_FORMAT(created_at, '%b %Y') AS bulan,
         MONTH(created_at)                AS month_num,
         YEAR(created_at)                 AS year_num,
         SUM(total_sale)                  AS pemasukan,
         SUM(total_capital)               AS pengeluaran,
         SUM(total_profit)                AS profit
       FROM sales
       WHERE user_id = ?
         AND created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY year_num, month_num, bulan
       ORDER BY year_num ASC, month_num ASC`,
      [userId]
    );

    // Top 5 produk terlaris
    const [topProducts] = await db.query(
      `SELECT
         p.name,
         SUM(s.quantity)     AS total_terjual,
         SUM(s.total_profit) AS total_profit
       FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.user_id = ? ${dateFilter}
       GROUP BY p.id, p.name
       ORDER BY total_terjual DESC
       LIMIT 5`,
      [userId]
    );

    res.json({
      success: true,
      data: {
        summary: summary[0],
        monthly_trend: monthly,
        top_products: topProducts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /sales/:id — detail satu transaksi
export const getSaleById = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const [rows] = await db.query(
      `SELECT s.*, p.name AS product_name FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.id = ? AND s.user_id = ?`,
      [id, userId]
    );
    if (!rows.length)
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan" });
    res.json({ success: true, data: rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /sales/:id — hapus transaksi & kembalikan stok
export const deleteSale = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const [existing] = await db.query(
      "SELECT * FROM sales WHERE id = ? AND user_id = ?",
      [id, userId]
    );
    if (!existing.length)
      return res.status(404).json({ success: false, message: "Transaksi tidak ditemukan" });

    const sale = existing[0];

    // Kembalikan stok produk
    await db.query(
      "UPDATE products SET stock = stock + ? WHERE id = ?",
      [sale.quantity, sale.product_id]
    );

    await db.query("DELETE FROM sales WHERE id = ?", [id]);
    res.json({ success: true, message: "Transaksi berhasil dihapus dan stok dikembalikan" });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};