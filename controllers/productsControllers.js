import { getDBConnection } from "../db/db.js";

export async function getGenres(req, res) {
  try {
    const db = await getDBConnection();

    const result = await db.all("SELECT DISTINCT genre FROM products");

    await db.close();

    const genres = result.map((genreObject) => genreObject.genre);

    res.json(genres);
  } catch (err) {
    console.error("Error fetching genres: ", err.message);
    res.status(500).json({ error: "Failed to fetch genres" });
  }
}

export async function getProducts(req, res) {
  try {
    const db = await getDBConnection();

    let query = "SELECT * FROM products";
    let params = [];

    const { genre, search } = req.query;

    if (search) {
      const searchPattern = `%${search}%`;
      query += " WHERE title LIKE ? OR artist LIKE ? OR genre LIKE ?";
      params.push(searchPattern, searchPattern, searchPattern);
    } else if (genre) {
      query += " WHERE genre = ?";
      params.push(genre);
    }

    const products = await db.all(query, params);

    await db.close();

    res.json(products);
  } catch (err) {
    console.error("Error fetching genres: ", err.message);
    res.status(500).json({ error: "Failed to fetch products" });
  }
}
