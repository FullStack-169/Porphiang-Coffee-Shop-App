import mongoose from 'mongoose';
import { connectDatabase } from '../src/db.js';
import { Product } from '../src/models/Product.js';
import { products } from '../demo/products.js';

try {
    await connectDatabase();
    await Product.init();
    for (const product of products) {
        await Product.updateOne(
            { name: product.name },
            { $setOnInsert: product },
            { upsert: true }
        );    
    }
    console.log(`Seed complete. Products: ${await Product.countDocuments()}`);
} catch (error) {
    reportDatabaseError(error);
} finally {
    await mongoose.disconnect();
}