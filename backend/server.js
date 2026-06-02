import cors from "cors";
import express from "express";
import mongoose from "mongoose";

const app = express();
const port = Number(process.env.PORT || 3000);
const mongoUrl = process.env.MONGO_URL || "mongodb://localhost:27017/catalogdb";

app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    price: { type: Number, required: true },
    category: { type: String, required: true }
  },
  {
    versionKey: false,
    timestamps: true
  }
);

const Product = mongoose.model("Product", productSchema);

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function connectWithRetry() {
  const maxAttempts = 15;

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    try {
      await mongoose.connect(mongoUrl, { serverSelectionTimeoutMS: 2000 });
      console.log("MongoDB connection ready");
      return;
    } catch (error) {
      if (attempt === maxAttempts) {
        throw error;
      }

      console.log(`Waiting for MongoDB... attempt ${attempt}/${maxAttempts}`);
      await wait(2000);
    }
  }
}

async function seedProducts() {
  const existing = await Product.countDocuments();

  if (existing > 0) {
    return;
  }

  await Product.insertMany([
    { name: "Laptop Basico", price: 499.99, category: "Tecnologia" },
    { name: "Teclado Mecanico", price: 79.95, category: "Accesorios" },
    { name: "Monitor 24 pulgadas", price: 149.5, category: "Pantallas" }
  ]);

  console.log("Initial products inserted");
}

app.get("/health", (_req, res) => {
  const dbUp = mongoose.connection.readyState === 1;

  if (!dbUp) {
    return res.status(500).json({
      ok: false,
      service: "app3-catalog-api",
      db: "down"
    });
  }

  return res.json({
    ok: true,
    service: "app3-catalog-api",
    db: "up",
    timestamp: new Date().toISOString()
  });
});

app.get("/api/products", async (_req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

app.post("/api/products", async (req, res) => {
  const name = (req.body?.name || "").toString().trim();
  const category = (req.body?.category || "").toString().trim();
  const price = Number(req.body?.price);

  if (!name || !category || Number.isNaN(price)) {
    return res.status(400).json({ message: "name, category and numeric price are required" });
  }

  try {
    const product = await Product.create({ name, category, price });
    return res.status(201).json(product);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

async function start() {
  try {
    await connectWithRetry();
    await seedProducts();

    app.listen(port, () => {
      console.log(`API listening on ${port}`);
    });
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}

start();
