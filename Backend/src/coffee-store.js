import { Product } from './models/Product.js';

// Send an explicit public shape, not Mongoose's internal fields.
export function toApiBook(document) {
    return {
        id: String(document._id),
        name: document.name,
        thaiName: document.thaiName,
        description: document.description,
        category: document.category,
        price: document.price
    };
}

export function createCoffeeStore() {
    return {
        async list({ limit, offset }) {
            const documents = await Product.find().sort({ _id: 1 }).skip(offset).limit(limit);
            return documents.map(toApiBook);
        },
        async find(name) {
            const document = await Product.findOne({name});
            return document ? toApiBook(document) : null;
        },
        async insert(command) {
            const document = await Product.create({ ...command });
            return toApiBook(document);
        },
        async update(name, command) {
            const changes = { ...command };
            const document = await Product.findOneAndUpdate({ name }, { $set: changes }, { returnDocument: 'after', runValidators: true });
            return document ? toApiBook(document) : null;
        },
        async remove(name) {
            const document = await Product.findOneAndDelete({name});
            return document !== null;
        }
    };
}