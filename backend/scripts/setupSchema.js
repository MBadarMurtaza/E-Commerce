import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({
  path: new URL("../.env", import.meta.url),
});
console.log("MongoDB URL loaded:", !!process.env.MONGO_URL);

async function setupSchema() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    const db = mongoose.connection.db;
    console.log("✅ Connected to MongoDB for schema setup");

    for (const name of ["users", "products", "orders"]) {
      const found = await db.listCollections({ name }).toArray();
      if (found.length === 0) await db.createCollection(name);
    }

    // 1. $jsonSchema validation on users
    await db.command({
        collMod: "users",
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["name", "email", "password"],
            properties: {
              name: { bsonType: "string" },
              email: { bsonType: "string" },
              password: { bsonType: "string" },
              role: { enum: ["customer", "admin"] },
            },
          },
        },
        validationLevel: "moderate",
      });

    // 2. $jsonSchema validation on products (now allows all 5 categories)
    await db.command({
        collMod: "products",
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["id", "name", "category", "new_price"],
            properties: {
              id: { bsonType: "number" },
              name: { bsonType: "string" },
              category: { enum: ["men", "women", "kid", "shoes", "accessories"] },
              new_price: { bsonType: "number", minimum: 0 },
              stockQty: { bsonType: "number", minimum: 0 },
            },
          },
        },
        validationLevel: "moderate",
      });

    // 3. $jsonSchema validation on orders
    await db.command({
        collMod: "orders",
        validator: {
          $jsonSchema: {
            bsonType: "object",
            required: ["userId", "items", "totalAmount", "status"],
            properties: {
              totalAmount: { bsonType: "number", minimum: 0 },
              status: { enum: ["pending", "paid", "shipped", "delivered", "cancelled"] },
              items: { bsonType: "array", minItems: 1 },
            },
          },
        },
        validationLevel: "moderate",
      });

    // 4. Create Indexes
    await db.collection("users").createIndex({ email: 1 }, { unique: true });
    await db.collection("products").createIndex({ id: 1 }, { unique: true });
    await db.collection("products").createIndex({ category: 1, new_price: 1 });
    await db.collection("orders").createIndex({ createdAt: -1 });

    console.log("✅ $jsonSchema validators and 4 indexes created successfully!");
  } catch (err) {
    console.error("❌ Error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

setupSchema();