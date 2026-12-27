import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config({
  path: new URL("../.env", import.meta.url)
});
console.log("MongoDB URL loaded:", !!process.env.MONGO_URL);
async function runQueries() {
  try {
    await mongoose.connect(process.env.MONGO_URL);
    const db = mongoose.connection.db;
    const products = db.collection("products");
    const orders = db.collection("orders");
    const users = db.collection("users");

    console.log("\n=== 10 MEANINGFUL QUERIES ===");
    console.log("Q1 ($gte, $lte):", await products.countDocuments({ new_price: { $gte: 40, $lte: 100 } }));
    console.log("Q2 ($and):", await products.countDocuments({ $and: [{ category: "women" }, { stockQty: { $gte: 30 } }] }));
    console.log("Q3 ($or):", await products.countDocuments({ $or: [{ category: "men" }, { new_price: { $lt: 45 } }] }));
    console.log("Q4 ($in):", await users.countDocuments({ city: { $in: ["Lahore", "Karachi"] } }));
    console.log("Q5 ($all array):", await products.countDocuments({ tags: { $all: ["summer"] } }));
    console.log("Q6 (Projection):", await products.find({}, { projection: { _id: 0, name: 1, new_price: 1 } }).limit(3).toArray());
    console.log("Q7 (Sort desc):", await products.find().sort({ new_price: -1 }).limit(3).project({ _id: 0, name: 1, new_price: 1 }).toArray());
    console.log("Q8 (Pagination p2):", await products.find().skip(5).limit(5).project({ _id: 0, id: 1, name: 1 }).toArray());
    console.log("Q9 (Orders > $150):", await orders.countDocuments({ totalAmount: { $gt: 150 } }));
    console.log("Q10 (Regex search):", await products.countDocuments({ name: { $regex: "MEN", $options: "i" } }));

    console.log("\n=== 4 AGGREGATION PIPELINES ===");
    console.log("Agg 1 (Monthly Sales):", await orders.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: { $dateToString: { format: "%Y-%m", date: "$createdAt" } }, revenue: { $sum: "$totalAmount" }, orders: { $sum: 1 } } },
      { $sort: { _id: 1 } },
    ]).toArray());

    console.log("Agg 2 (Top 5 Products):", await orders.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.name", qtySold: { $sum: "$items.qty" }, revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.qty"] } } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]).toArray());

    console.log("Agg 3 (Category Revenue):", await orders.aggregate([
      { $unwind: "$items" },
      { $group: { _id: "$items.category", revenue: { $sum: { $multiply: ["$items.unitPrice", "$items.qty"] } }, units: { $sum: "$items.qty" } } },
      { $sort: { revenue: -1 } },
    ]).toArray());

    console.log("Agg 4 (Top Customers, $lookup):", await orders.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: "$userId", totalSpent: { $sum: "$totalAmount" }, orders: { $sum: 1 } } },
      { $sort: { totalSpent: -1 } },
      { $limit: 5 },
      { $lookup: { from: "users", localField: "_id", foreignField: "_id", as: "customer" } },
      { $unwind: "$customer" },
      { $project: { _id: 0, name: "$customer.name", totalSpent: 1, orders: 1 } },
    ]).toArray());

    console.log("\n=== EXPLAIN() BEFORE vs AFTER INDEX ===");
    const queryFilter = { category: "women", new_price: { $gte: 50, $lte: 100 } };

    // Drop compound index to show COLLSCAN
    await products.dropIndex("category_1_new_price_1").catch(() => {});
    const before = await products.find(queryFilter).explain("executionStats");
    console.log("BEFORE INDEX:", before.queryPlanner.winningPlan.stage, "| Docs Examined:", before.executionStats.totalDocsExamined);

    // Re-create compound index to show IXSCAN
    await products.createIndex({ category: 1, new_price: 1 });
    const after = await products.find(queryFilter).explain("executionStats");
    console.log("AFTER INDEX:", after.queryPlanner.winningPlan.inputStage?.stage || after.queryPlanner.winningPlan.stage, "| Docs Examined:", after.executionStats.totalDocsExamined);
  } catch (err) {
    console.error("❌ Query error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

runQueries();