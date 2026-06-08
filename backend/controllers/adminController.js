import db from "../db.js";

// GET /admin/stats
export const getPlatformStats = async (req, res) => {
  try {
    const [[users]] = await db.query(
      `SELECT
         COUNT(*) AS total_users,
         SUM(role = 'user')        AS total_regular,
         SUM(role = 'admin')       AS total_admin,
         SUM(role = 'super_admin') AS total_super_admin
       FROM users`
    );

    const [[sales]] = await db.query(
      `SELECT
         COUNT(*)                      AS total_transaksi,
         COALESCE(SUM(total_sales), 0) AS total_pemasukan,
         COALESCE(SUM(total_cost), 0)  AS total_modal,
         COALESCE(SUM(profit), 0)      AS total_profit
       FROM sales`
    );

    const [[products]] = await db.query(
      `SELECT COUNT(*) AS total_products FROM products`
    );

    const [[consultations]] = await db.query(
      `SELECT COUNT(*) AS total_consultations FROM consultations`
    );

    const [monthly] = await db.query(
      `SELECT
         DATE_FORMAT(created_at, '%b %Y') AS bulan,
         MONTH(created_at)                AS month_num,
         YEAR(created_at)                 AS year_num,
         COUNT(*)                         AS transaksi,
         SUM(total_sales)                 AS pemasukan,
         SUM(profit)                      AS profit
       FROM sales
       WHERE created_at >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
       GROUP BY year_num, month_num, bulan
       ORDER BY year_num ASC, month_num ASC`
    );

    const [topUsers] = await db.query(
      `SELECT
         u.id, u.username, u.email,
         COUNT(s.id)   AS total_transaksi,
         SUM(s.profit) AS total_profit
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

// GET /admin/users
export const getAllUsers = async (req, res) => {
  try {
    const { search, role } = req.query;

    let query = `
      SELECT
        u.id, u.username, u.email, u.role,
        u.created_at,
        COUNT(DISTINCT s.id)         AS total_transaksi,
        COUNT(DISTINCT p.id)         AS total_produk,
        COALESCE(SUM(s.profit), 0)   AS total_profit
      FROM users u
      LEFT JOIN sales s    ON u.id = s.user_id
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

// GET /admin/users/:id
export const getUserDetail = async (req, res) => {
  try {
    const { id } = req.params;

    const [[user]] = await db.query(
      `SELECT id, username, email, role, created_at FROM users WHERE id = ?`,
      [id]
    );
    if (!user)
      return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    const [recentSales] = await db.query(
      `SELECT * FROM sales
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 10`,
      [id]
    );

    const [[summary]] = await db.query(
      `SELECT
         COUNT(*)                      AS total_transaksi,
         COALESCE(SUM(total_sales), 0) AS total_pemasukan,
         COALESCE(SUM(profit), 0)      AS total_profit
       FROM sales WHERE user_id = ?`,
      [id]
    );

    const [userProducts] = await db.query(
      `SELECT id, name, capital_price, selling_price, stock, created_at
       FROM products
       WHERE user_id = ?
       ORDER BY created_at DESC LIMIT 10`,
      [id]
    );

    res.json({
      success: true,
      data: {
        user,
        summary,
        recent_sales: recentSales,
        products: userProducts,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// PATCH /admin/users/:id/role
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;
    const requesterId = req.user.id;

    const validRoles = ["user", "admin", "super_admin"];
    if (!validRoles.includes(role))
      return res.status(400).json({ success: false, message: "Role tidak valid" });

    if (Number(id) === requesterId)
      return res.status(403).json({ success: false, message: "Tidak bisa mengubah role sendiri" });

    const [[target]] = await db.query(
      "SELECT id, username, role FROM users WHERE id = ?",
      [id]
    );
    if (!target)
      return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    await db.query("UPDATE users SET role = ? WHERE id = ?", [role, id]);

    res.json({
      success: true,
      message: `Role ${target.username} berhasil diubah menjadi ${role}`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// DELETE /admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    const requesterId = req.user.id;

    if (Number(id) === requesterId)
      return res.status(403).json({ success: false, message: "Tidak bisa menghapus akun sendiri" });

    const [[user]] = await db.query(
      "SELECT id, username, role FROM users WHERE id = ?",
      [id]
    );
    if (!user)
      return res.status(404).json({ success: false, message: "User tidak ditemukan" });

    if (user.role === "super_admin")
      return res.status(403).json({ success: false, message: "Tidak bisa menghapus super admin" });

    await db.query("DELETE FROM users WHERE id = ?", [id]);
    res.json({
      success: true,
      message: `User ${user.username} berhasil dihapus`,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /admin/transactions
export const getAllTransactions = async (req, res) => {
  try {
    const { limit = 50, offset = 0 } = req.query;

    const [rows] = await db.query(
      `SELECT s.*, u.username, u.email
       FROM sales s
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

// fetch user product
export const getAllProducts = async (req, res) => {
  try {
    const { search } = req.query;

    let query = `
      SELECT
        p.id, p.name, p.description,
        p.capital_price, p.selling_price,
        p.stock, p.image, p.created_at,
        u.id       AS user_id,
        u.username AS owner_username,
        u.email    AS owner_email
      FROM products p
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += " AND (p.name LIKE ? OR u.username LIKE ?)";
      params.push(`%${search}%`, `%${search}%`);
    }

    query += " ORDER BY p.created_at DESC";

    const [rows] = await db.query(query, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};