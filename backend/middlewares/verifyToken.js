import jwt from "jsonwebtoken";

export const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    // Kembalikan 401 (bukan 403) agar frontend bisa redirect ke login
    return res.status(401).json({
      message: error.name === "TokenExpiredError"
        ? "Sesi habis, silakan login kembali"
        : "Token invalid",
    }); 
  }
};