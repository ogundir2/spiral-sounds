import express from "express";
import cors from "cors";
import { productsRouter } from "./routes/products.js";
import { authRouter } from "./routes/auth.js";
import { meRouter } from "./routes/me.js";
import session from "express-session";
import dotenv from "dotenv";
import { cartRouter } from "./routes/cart.js";

dotenv.config();

const app = express();
const PORT = 8000;
const secret =
  process.env.SPIRAL_SESSION_SECRET || "longlongago-michaelpower-openup";

app.use(cors());

app.use(express.json());

app.use(
  session({
    secret: secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: "lax",
    },
  })
);

app.use(express.static("public"));

app.use("/api/products", productsRouter);
app.use("/api/auth/me", meRouter);
app.use("/api/auth", authRouter);
app.use("/api/cart", cartRouter);

app
  .listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  })
  .on("error", (err) => {
    console.error("Failed to start server:", err);
  });
