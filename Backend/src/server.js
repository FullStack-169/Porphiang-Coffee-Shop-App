import mongoose from 'mongoose';
import { connectDatabase, reportDatabaseError } from './db.js';
import { createApp } from './app.js';

try {
    await connectDatabase();
    const app = createApp();
    app.listen(Number(process.env.PORT ?? 3001), '127.0.0.1', () => {
        console.log('API listening on port ' + (process.env.PORT));
    });
} catch (error) {
    reportDatabaseError(error);
} finally {
    await mongoose.disconnect();
}