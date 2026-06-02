import db from "../db.js";

// GET /admin/stats — statistik platform keseluruhan
export const getPlatformStats = async (req, res) => {
  try {
    const [[users]] = await db.query(
      `SELECT
         COUNT(*) AS total_users,
         SUM(role = 'user') AS total_regular,
         SUM(role = 'admin') AS total_admin,
         SUM(role = 'super_admin') AS total_super_admin
       FROM users`
    );

    const [[sales]] = await db.query(
      `SELECT
         COUNT(*)                        AS total_transaksi,
         COALESCE(SUM(total_sale), 0)    AS total_pemasukan,
         COALESCE(SUM(total_capital), 0) AS total_modal,
         COALESCE(SUM(total_profit), 0)  AS total_profit
       FROM sales`
    );

    const [[products]] = await db.query(
      `SELECT COUNT(*) AS total_products FROM products`
    );

    const [[consultations]] = await db.query(
      `SELECT COUNT(*) AS total_consultations FROM consultations`
    );

    // Tren transaksi 6 bulan terakhir
    const [monthly] = await db.query(
      `SELECT
         DATE_FORMAT(created_at, '%b %Y') AS bulan,
         MONTH(created_at)                AS month_num,
         YEAR(created_at)                 AS year_num,
         COUNT(*)                         AS transaksi,
         SUM(total_sale)                  AS pemasukan,
         SUM(total_profit)                AS profit
       FROM sales
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY year_num, month_num, bulan
       ORDER BY year_num ASC, month_num ASC`
    );

    // User paling aktif (by transaksi)
    const [topUsers] = await db.query(
      `SELECT
         u.id, u.username, u.email,
         COUNT(s.id)          AS total_transaksi,
         SUM(s.total_profit)  AS total_profit
       FROM users u
       LEFT JOIN sales s ON u.id = s.user_id
       WHERE u.role = 'user'
       GROUP BY u.id, u.username, u.email
       ORDER BY total_transaksi DESC
       LIMIT 5`
    );

    res.json({
      success: true,
      data: {
        users,
        sales,
        products,
        consultations,
        monthly_trend: monthly,
        top_users: topUsers,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /admin/users — semua user
export const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;

    let query = `
      SELECT
        u.id, u.username, u.email, u.role,
        u.created_at,
        COUNT(DISTINCT s.id)  AS total_transaksi,
        COUNT(DISTINCT p.id)  AS total_produk,
        COALESCE(SUM(s.total_profit), 0) AS total_profit
      FROM users u
      LEFT JOIN sales s ON u.id = s.user_id
      LEFT JOIN products p ON u.id = p.user_id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += " AND (u.username LIKE ? OR u.email LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }
    if (role) {
      query += " AND u.role = ?";
      params.push(role);
    }

    query += " GROUP BY u.id, u.username, u.email, u.role, u.created_at ORDER BY u.created_at DESC";

    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /admin/users/:id — detail user + transaksi terakhir
export const getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [[user]] = await db.query(
      `SELECT id, username, email, role, created_at FROM users WHERE id = ?`,
      [id]
    );
    if (!user) return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    const [recentSales] = await db.query(
      `SELECT s.*, p.name AS product_name FROM sales s
       JOIN products p ON s.product_id = p.id
       WHERE s.user_id = ?
       ORDER BY s.created_at DESC LIMIT 10`,
      [id]
    );

    const [[summary]] = await db.query(
      `SELECT
         COUNT(*)                        AS total_transaksi,
         COALESCE(SUM(total_sale), 0)    AS total_pemasukan,
         COALESCE(SUM(total_profit), 0)  AS total_profit
       FROM sales WHERE user_id = ?`,
      [id]
    );

    res.json({ success: true, data: { user, summary, recent_sales: recentSales } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /admin/users/:id/role — ubah role (super_admin only)
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    const validRoles = ["user", "admin", "super_admin"];
    if (!validRoles.includes(role))
      return res.status(400).json({ success: false, message: "Role tidak valid" });

    // Tidak boleh ubah role diri sendiri
    if (Number(id) === requesterId)
      return res.status(403).json({ success: false, message: "Tidak bisa mengubah role sendiri" });

    const [[target]] = await db.query("SELECT id, username, role FROM users WHERE id = ?", [id]);
    if (!target) return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    await db.query("UPDATE users SET role = ? WHERE id = ?", [role, id]);

    res.json({ success: true, message: `Role ${target.username} berhasil diubah menjadi ${role}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /admin/users/:id — hapus user (super_admin only)
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user.id;

    if (Number(id) === requesterId)
      return res.status(403).json({ success: false, message: "Tidak bisa menghapus akun sendiri" });

    const [[user]] = await db.query("SELECT id, username, role FROM users WHERE id = ?", [id]);
    if (!user) return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    // Tidak boleh hapus super_admin lain
    if (user.role === "super_admin")
      return res.status(403).json({ success: false, message: "Tidak bisa menghapus super admin" });

    await db.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({ success: true, message: `User ${user.username} berhasil dihapus` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /admin/transactions — semua transaksi semua user
export const getAllTransactions = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const [rows] = await db.query(
      `SELECT
         s.*, p.name AS product_name,
         u.username, u.email
       FROM sales s
       JOIN products p ON s.product_id = p.id
       JOIN users u ON s.user_id = u.id
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`,
      [parseInt(limit), parseInt(offset)]
    );

    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};