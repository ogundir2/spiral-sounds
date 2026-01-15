import { getDBConnection } from "../db/db.js";

export async function getCurrentUser(req, res) {
  try {
    if (!req.session.userId) {
      return res.json({ isLoggedIn: false });
    }

    const db = await getDBConnection();

    const { name } = await db.get("SELECT name FROM users WHERE id = ?", [
      req.session.userId,
    ]);

    res.json({ isLoggedIn: true, name });
  } catch (err) {
    console.error("Error getting current user: ", err.message);
    res.status(500).json({ error: "Internal server error" });
  }
}
