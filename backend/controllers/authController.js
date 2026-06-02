import db from "../db.js";

import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";

export const register =
  async (req, res) => {
    try {
      const {
        username,
        email,
        password,
      } = req.body;

      const [existingUser] =
        await db.query(
          "SELECT * FROM users WHERE email = ?",
          [email]
        );

      if (existingUser.length > 0) {
        return res.status(400).json({
          message:
            "Email sudah digunakan",
        });
      }

      const hashedPassword =
        await bcrypt.hash(
          password,
          10
        );

      await db.query(
        `
        INSERT INTO users
        (username, email, password)
        VALUES (?, ?, ?)
        `,
        [
          username,
          email,
          hashedPassword,
        ]
      );

      res.json({
        message:
          "Register berhasil",
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  };

export const login =
  async (req, res) => {
    try {
      const { email, password } =
        req.body;

      const [users] =
        await db.query(
          "SELECT * FROM users WHERE email = ?",
          [email]
        );

      const user = users[0];

      if (!user) {
        return res.status(400).json({
          message:
            "Email tidak ditemukan",
        });
      }

      const isMatch =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!isMatch) {
        return res.status(400).json({
          message:
            "Password salah",
        });
      }

      const token = jwt.sign(
  {
    id: user.id,
    role: user.role,
  },

  process.env.JWT_SECRET,

  {
    expiresIn:
      process.env.JWT_EXPIRES_IN,
  }
);

      res.json({
        token,

        user: {
          id: user.id,

          username:
            user.username,

          email: user.email,

          role: user.role,
        },
      });
    } catch (error) {
      console.log(error);

      res.status(500).json({
        message: "Server error",
      });
    }
  };