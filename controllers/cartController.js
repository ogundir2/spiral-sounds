import { getDBConnection } from "../db/db.js";

export async function addToCart(req, res) {
  try {
    const productId = parseInt(req.body.productId, 10);

    if (isNaN(productId)) {
      console.error("is nan: ", productId);
      return res.status(400).json({ error: "Invalid product ID" });
    }

    const db = await getDBConnection();

    const cartItem = await db.get(
      "SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ?",
      [req.session.userId, productId]
    );

    if (cartItem) {
      await db.run(
        "UPDATE cart_items SET quantity = quantity + 1 WHERE id = ?",
        [cartItem.id]
      );
    } else {
      await db.run(
        "INSERT INTO cart_items (user_id, product_id, quantity) VALUES (?, ? ,1)",
        req.session.userId,
        productId
      );
    }

    res.json({ message: "Added to cart!" });
  } catch (err) {
    console.error("Error adding to cart: ", err.message);
    res.status(500).json({ message: "Error ading to cart" });
  }
}

export async function getCartCount(req, res) {
  try {
    const db = await getDBConnection();

    const { totalItems } = await db.get(
      "SELECT SUM(quantity) AS totalItems FROM cart_items WHERE user_id = ?",
      [req.session.userId]
    );

    res.json({ totalItems: totalItems || 0 });
  } catch (err) {
    console.error("Error getting cart count: ", err.message);
    res.status(500).json({ message: "Error getting cart count" });
  }
}

export async function getAll(req, res) {
  try {
    const db = await getDBConnection();

    const items = await db.all(
      `
        SELECT cart_items.id AS cartItemId, cart_items.quantity, products.title, products.artist, products.price FROM cart_items
        INNER JOIN products ON cart_items.product_id = products.id
        WHERE user_id = ?
        `,
      [req.session.userId]
    );

    res.json({ items });
  } catch (err) {
    console.error("Error getting cart items: ", err.message);
    res.status(500).json({ message: "Error getting cart items" });
  }
}

export async function deleteItem(req, res) {
  try {
    itemId = parseInt(req.params.itemId, 10);

    if (isNaN(itemId)) {
      console.error("is nan: ", itemId);
      return res.status(400).json({ error: "Invalid item ID" });
    }

    const db = await getDBConnection();

    await db.run("DELETE FROM cart_items WHERE id = ? AND user_id = ?", [
      itemId,
      req.session.userId,
    ]);

    res.status(204).send();
  } catch (err) {
    console.error("Error deleting cart item: ", err.message);
    res.status(500).json({ message: "Error deleting cart item" });
  }
}

export async function deleteAll(req, res) {
  try {
    const db = await getDBConnection();

    await db.run("DELETE FROM cart_items WHERE user_id = ?", [
      req.session.userId,
    ]);

    res.status(204).send();
  } catch (err) {
    console.error("Error deleting cart items: ", err.message);
    res.status(500).json({ message: "Error deleting cart items" });
  }
}
