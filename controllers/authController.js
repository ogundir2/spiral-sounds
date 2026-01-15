import bcrypt from "bcryptjs";
import validator from "validator";
import { getDBConnection } from "../db/db.js";

export async function registerUser(req, res) {
  try {
    // Validate Data
    let { name, email, username, password } = req.body;

    if (!name || !email || !username || !password) {
      return res
        .status(400)
        .json({ error: "Invalid data. Ensure all required data is present" });
    }

    name = name.trim();
    email = email.trim();
    username = username.trim();

    if (!/^[a-zA-Z0-9_-]{1,20}$/.test(username)) {
      return res.status(400).json({
        error:
          "Username must be 1–20 characters, using letters, numbers, _ or -.",
      });
    }

    if (!validator.isEmail(email)) {
      return res.status(400).json({ error: "Invalid email" });
    }

    // Create user in DB
    const db = await getDBConnection();

    const { count } = await db.get(
      `SELECT COUNT(*) AS count from users WHERE email = ? OR username = ?`,
      [email, username]
    );

    if (count != 0) {
      return res
        .status(409)
        .json({ error: "Email or username already in use." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await db.run(
      "INSERT INTO users (name, email, username, password) VALUES (?, ?, ?, ?)",
      [name.trim(), email, username, hashedPassword]
    );

    req.session.userId = user.lastID;

    res.status(201).json({ message: "User created" });
  } catch (err) {
    console.error(err.message);
    return res.status(500).json({ error: "Error creating account" });
  }
}

export async function loginUser(req, res) {
  try {
    let { username, password } = req.body;
    if (!username || !password)
      return res.status(400).json({ error: "All fields are required" });

    username = username.trim();

    const db = await getDBConnection();

    const user = await db.get(
      "SELECT id, username, password FROM users WHERE username = ?",
      [username]
    );

    if (!user) return res.status(401).json({ error: "Invalid credentials" });

    if (!(await bcrypt.compare(password, user.password)))
      return res.status(401).json({ error: "Invalid credentials" });

    req.session.userId = user.id;

    res.status(201).json({ message: "Logged in" });
  } catch (err) {
    console.error("Login error:", err.message);
    res.status(500).json({ error: "Login failed. Please try again." });
  }
}

export async function logoutUser(req, res) {
  try {
    req.session.destroy(() => {
      res.json({ message: "Logged out" });
    });
  } catch (err) {
    console.error("Logout error:", err.message);
    res.status(500).json({ error: "Lougout failed. Please try again." });
  }
}
