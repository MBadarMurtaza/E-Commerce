import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

import Admin from "../models/Admin.js";
import Category from "../models/Category.js";
import Users from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";
import Payment from "../models/Payment.js";
import PriceAudit from "../models/PriceAudit.js";

dotenv.config({
  path: new URL("../.env", import.meta.url),
});

async function seed() {
  try {
    const { ADMIN_PASSWORD, CUSTOMER_PASSWORD } = process.env;
    if (!ADMIN_PASSWORD || !CUSTOMER_PASSWORD) {
      throw new Error("Set ADMIN_PASSWORD and CUSTOMER_PASSWORD in .env");
    }
    await mongoose.connect(process.env.MONGO_URL);
    console.log("✅ Connected to MongoDB for seeding...");

    await Promise.all([
      Admin.deleteMany({}),
      Category.deleteMany({}),
      Users.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Payment.deleteMany({}),
      PriceAudit.deleteMany({}),
    ]);

    // 1. Admin
    const adminPass = await bcrypt.hash(ADMIN_PASSWORD, 10);
    await Admin.create({
      name: "Store Admin",
      email: "admin@shop.pk",
      password: adminPass,
      role: "admin",
    });

    // 2. Categories (5)
    const categoryData = [
      { name: "men", description: "Men's apparel, shirts, jackets, and outerwear" },
      { name: "women", description: "Women's fashion, dresses, tops, and knitwear" },
      { name: "kid", description: "Kids' wear, casual outfits, and winter jackets" },
      { name: "shoes", description: "Sneakers, boots, loafers, and formal footwear" },
      { name: "accessories", description: "Watches, bags, sunglasses, and fashion essentials" },
    ];
    await Category.insertMany(categoryData);

    // 3. Customers (25)
    const custPass = await bcrypt.hash(CUSTOMER_PASSWORD, 10);
    const cities = ["Lahore", "Karachi", "Islamabad", "Faisalabad", "Multan"];
    const usersToInsert = [];
    for (let i = 1; i <= 25; i++) {
      const cart = {};
      for (let c = 0; c < 300; c++) cart[c] = 0;
      usersToInsert.push({
        name: `Customer ${i}`,
        email: `customer${i}@shop.pk`,
        password: custPass,
        role: "customer",
        city: cities[i % cities.length],
        cartData: cart,
      });
    }
    const createdUsers = await Users.insertMany(usersToInsert);

    // 4. Products (5 categories x 50 items = 250 total)
    // Each category has distinct title + image pairs so items match accurately
    const templates = {
      women: {
        baseItems: [
          { name: "Floral Summer Maxi Dress", image: "https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=500&q=80", price: 65 },
          { name: "Beige Knit Cardigan Sweater", image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=500&q=80", price: 55 },
          { name: "Classic White Linen Blouse", image: "https://images.unsplash.com/photo-1564257631407-4deb1f99d992?w=500&q=80", price: 45 },
          { name: "Tailored Black Blazer Jacket", image: "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&q=80", price: 95 },
          { name: "High-Waist Blue Denim Jeans", image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=500&q=80", price: 58 },
          { name: "Pink Cotton Casual Hoodie", image: "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=500&q=80", price: 49 },
          { name: "Satin Midi Slip Dress", image: "https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=500&q=80", price: 78 },
          { name: "Oversized Trench Coat", image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=500&q=80", price: 112 },
          { name: "Pleated A-Line Skirt", image: "https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=500&q=80", price: 52 },
          { name: "Ribbed Turtleneck Sweater", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=500&q=80", price: 62 },
        ],
        editions: ["Classic", "Essential", "Signature", "Limited", "Luxe"],
      },
      men: {
        baseItems: [
          { name: "Slim Fit Blue Denim Jacket", image: "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=500&q=80", price: 85 },
          { name: "Classic White Crewneck T-Shirt", image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=500&q=80", price: 25 },
          { name: "Navy Blue Formal Suit Blazer", image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80", price: 145 },
          { name: "Black Pullover Fleece Hoodie", image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80", price: 58 },
          { name: "Checkered Flannel Button Shirt", image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=500&q=80", price: 44 },
          { name: "Olive Green Bomber Jacket", image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=500&q=80", price: 98 },
          { name: "Charcoal Wool Overcoat", image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=500&q=80", price: 130 },
          { name: "Oxford Cotton Dress Shirt", image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=500&q=80", price: 48 },
          { name: "Relaxed Fit Chino Pants", image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&q=80", price: 54 },
          { name: "Heavyweight Knit Crew Sweater", image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&q=80", price: 66 },
        ],
        editions: ["Classic", "Urban", "Heritage", "Pro", "Tailored"],
      },
      kid: {
        baseItems: [
          { name: "Kids Yellow Casual T-Shirt", image: "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=500&q=80", price: 22 },
          { name: "Boys Denim Overalls Set", image: "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=500&q=80", price: 42 },
          { name: "Kids Warm Winter Puffer Jacket", image: "https://images.unsplash.com/photo-1622290291468-a28f7a7dc6a8?w=500&q=80", price: 58 },
          { name: "Girls Cotton Floral Dress", image: "https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?w=500&q=80", price: 38 },
          { name: "Kids Cozy Striped Sweater", image: "https://images.unsplash.com/photo-1522771930-78848d9293e8?w=500&q=80", price: 34 },
          { name: "Kids Soft Cotton Hoodie", image: "https://images.unsplash.com/photo-1519457431-44ccd64a579b?w=500&q=80", price: 36 },
          { name: "Toddler Casual Play Set", image: "https://images.unsplash.com/photo-1543854704-2b1b011701e6?w=500&q=80", price: 32 },
          { name: "Kids Printed Graphic Tee", image: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=500&q=80", price: 20 },
          { name: "Girls Pastel Knit Cardigan", image: "https://images.unsplash.com/photo-1471286174890-9c112ffca5b4?w=500&q=80", price: 40 },
          { name: "Boys Everyday Jogger Outfit", image: "https://images.unsplash.com/photo-1514090458221-65bb69cf63e6?w=500&q=80", price: 35 },
        ],
        editions: ["Classic", "Junior", "Active", "Comfort", "Plus"],
      },
      shoes: {
        baseItems: [
          { name: "Red Athletic Running Sneakers", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80", price: 78 },
          { name: "White Leather Low-Top Sneakers", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=500&q=80", price: 72 },
          { name: "Neon Sport Performance Trainers", image: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=500&q=80", price: 88 },
          { name: "Classic Canvas Skate Shoes", image: "https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80", price: 62 },
          { name: "Triple White Street Sneakers", image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=500&q=80", price: 84 },
          { name: "Minimalist Grey Running Shoes", image: "https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=500&q=80", price: 76 },
          { name: "Brown Leather Chelsea Boots", image: "https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=500&q=80", price: 115 },
          { name: "High-Top Urban Sneakers", image: "https://images.unsplash.com/photo-1552346154-21d32810aba3?w=500&q=80", price: 94 },
          { name: "Black Formal Derby Shoes", image: "https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=500&q=80", price: 108 },
          { name: "Suede Casual Slip-On Loafers", image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=500&q=80", price: 68 },
        ],
        editions: ["Core", "Air", "Pro", "Street", "Lite"],
      },
      accessories: {
        baseItems: [
          { name: "Minimalist Silver Wrist Watch", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&q=80", price: 85 },
          { name: "Classic Polarized Sunglasses", image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80", price: 42 },
          { name: "Leather Crossbody Messenger Bag", image: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&q=80", price: 74 },
          { name: "Everyday Canvas Travel Backpack", image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=500&q=80", price: 64 },
          { name: "Vintage Brown Leather Watch", image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?w=500&q=80", price: 92 },
          { name: "Structured Leather Tote Bag", image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=500&q=80", price: 88 },
          { name: "Slim Bifold Leather Wallet", image: "https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&q=80", price: 36 },
          { name: "Classic Cotton Baseball Cap", image: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=500&q=80", price: 24 },
          { name: "Braided Leather Dress Belt", image: "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=500&q=80", price: 38 },
          { name: "Woven Cashmere Winter Scarf", image: "https://images.unsplash.com/photo-1520903920243-00d872a2d1c9?w=500&q=80", price: 45 },
        ],
        editions: ["Classic", "Studio", "Heritage", "Prime", "Essential"],
      },
    };

    const tagPool = ["casual", "summer", "winter", "trending", "sale", "new"];
    const productsToInsert = [];
    let currentId = 1;

    for (const [catName, cfg] of Object.entries(templates)) {
      // Loop edition outer, baseItems inner so the FIRST 10 products in EVERY category
      // are 100% unique items with 100% unique photos (no repeats in Popular/New!)
      for (let edIdx = 0; edIdx < cfg.editions.length; edIdx++) {
        const edition = cfg.editions[edIdx];
        for (let itemIdx = 0; itemIdx < cfg.baseItems.length; itemIdx++) {
          const base = cfg.baseItems[itemIdx];
          const priceBump = edIdx * 5;
          const newPrice = base.price + priceBump;
          const oldPrice = newPrice + 15;
          const displayName = edIdx === 0 ? base.name : `${base.name} (${edition})`;

          productsToInsert.push({
            id: currentId,
            name: displayName,
            image: base.image,
            category: catName,
            old_price: oldPrice,
            new_price: newPrice,
            stockQty: 15 + ((currentId * 3) % 50),
            tags: [tagPool[(itemIdx + edIdx) % tagPool.length], tagPool[(itemIdx + 2) % tagPool.length]],
            available: true,
          });

          currentId++;
        }
      }
    }

    const createdProducts = await Product.insertMany(productsToInsert);

    // 5. Seed Orders (60) & Payments (60)
    const methods = ["card", "cod", "bank_transfer"];
    const statuses = ["paid", "shipped", "delivered"];
    const ordersToInsert = [];

    for (let i = 0; i < 60; i++) {
      const user = createdUsers[i % createdUsers.length];
      const p1 = createdProducts[(i * 4) % createdProducts.length];
      const p2 = createdProducts[(i * 4 + 50) % createdProducts.length];
      const items = [
        {
          productId: p1.id,
          name: p1.name,
          unitPrice: p1.new_price,
          qty: (i % 3) + 1,
          category: p1.category,
        },
        {
          productId: p2.id,
          name: p2.name,
          unitPrice: p2.new_price,
          qty: 1,
          category: p2.category,
        },
      ];
      const totalAmount = items.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
      const createdAt = new Date(Date.now() - i * 2 * 86400000);

      ordersToInsert.push({
        userId: user._id,
        items,
        totalAmount,
        status: statuses[i % statuses.length],
        createdAt,
      });
    }
    const createdOrders = await Order.insertMany(ordersToInsert);

    const paymentsToInsert = createdOrders.map((ord, idx) => ({
      orderId: ord._id,
      userId: ord.userId,
      method: methods[idx % methods.length],
      amount: ord.totalAmount,
      status: "completed",
      paidAt: ord.createdAt,
    }));
    await Payment.insertMany(paymentsToInsert);

    // 6. Seed Price Audits (50)
    const auditsToInsert = createdProducts
      .filter((_, idx) => idx % 5 === 0)
      .map((p) => ({
        productId: p.id,
        productName: p.name,
        oldPrice: p.old_price,
        newPrice: p.new_price,
        changedBy: "admin@shop.pk",
        changedAt: new Date(Date.now() - (p.id % 30) * 86400000),
      }));
    await PriceAudit.insertMany(auditsToInsert);

    const total =
      1 +
      categoryData.length +
      createdUsers.length +
      createdProducts.length +
      createdOrders.length +
      paymentsToInsert.length +
      auditsToInsert.length;

    console.log(`🎉 Seeded ${total} documents successfully!`);
    console.log(`📦 Products: ${createdProducts.length} (50 × 5 categories, unique titles & images in top 10 of each)`);
    console.log("🔑 Admin Login:    admin@shop.pk (password from .env)");
    console.log("🔑 Customer Login: customer1@shop.pk (password from .env)");
  } catch (err) {
    console.error("❌ Seed error:", err.message);
  } finally {
    await mongoose.disconnect();
  }
}

seed();