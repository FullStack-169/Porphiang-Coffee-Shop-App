import mongoose from 'mongoose';

export async function connectDatabase(options = {}) {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        throw new Error('URI_ERROR');
    }
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000, ...options });
}

// Do not print driver error.message: it may contain a private host or URI.
export function reportDatabaseError(error) {
    const message = error.message === 'URI_ERROR'
        ? 'Set MONGODB_URI in your private .env; replace all Atlas placeholders.'
        : 'Database operation failed. Check database user/password, IP access list, DNS/network, or Docker readiness. See Lab 10 troubleshooting.';
    console.error(message);
    process.exitCode = 1;
}