import express from "express";
import cors from "cors";
import { productsRouter } from "./routes/products.js";

const PORT = 8000;
const app = express();

app.use(cors());

app.use(express.static("public"));

app.use("/api/products", productsRouter);

app
  .listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  })
  .on("error", (err) => {
    console.error("Failed to start server:", err);
  });
