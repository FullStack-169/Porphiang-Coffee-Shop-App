import { Product } from './models/Product.js';

// Send an explicit public shape, not Mongoose's internal fields.
export function toApiProduct(document) {
    return {
        id: String(document._id),
        name: document.name,
        thaiName: document.thaiName,
        description: document.description,
        category: document.category,
        price: Number(document.price)
    };
}

export function createCoffeeStore() {
    return {
        async list({ limit, offset, search = "", filterCategory}) {
            const searchRegex = { $regex: search, $options: 'i' };
            const documents = await Product.find({
                $or: [
                    { name: searchRegex },
                    { thaiName: searchRegex }
                ],
                ...(filterCategory && { category: filterCategory })
            }).sort({ _id: 1 }).skip(offset).limit(limit);
            return documents.map(toApiProduct);
        },
        async find(name) {
            const document = await Product.findOne({name});
            return document ? toApiProduct(document) : null;
        },
        async findById(_id) {
            const document = await Product.findById(_id);
            return document ? toApiProduct(document) : null;
        },
        async insert(command) {
            const document = await Product.create({ ...command });
            return toApiProduct(document);
        },
        async update(name, command) {
            const changes = { ...command };
            const document = await Product.findOneAndUpdate({ name }, { $set: changes }, { returnDocument: 'after', runValidators: true });
            return document ? toApiProduct(document) : null;
        },
        async remove(name) {
            const document = await Product.findOneAndDelete({name});
            return document !== null;
        }
    };
}