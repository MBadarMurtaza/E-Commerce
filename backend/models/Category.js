import mongoose from "mongoose";
import Product from "./Product.js";
import Image from "./Image.js";

const categorySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, default: "" },
});

// Deletes a category, its products and their stored images, all or nothing
categorySchema.statics.deleteWithProducts = async function (id) {
  let result = null;
  await this.db.transaction(async (session) => {
    const category = await this.findByIdAndDelete(id, { session });
    if (!category) return;

    // Products store the category name in any letter case
    const name = category.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const filter = { category: { $regex: `^${name}$`, $options: "i" } };

    const products = await Product.find(filter).session(session);
    const imageIds = products
      .map((p) => p.image.match(/\/images\/([a-f0-9]{24})$/)?.[1])
      .filter(Boolean);

    await Product.deleteMany(filter, { session });
    await Image.deleteMany({ _id: { $in: imageIds } }, { session });
    result = { category, deletedProducts: products.length };
  });
  return result;
};

export default mongoose.model("Category", categorySchema);
