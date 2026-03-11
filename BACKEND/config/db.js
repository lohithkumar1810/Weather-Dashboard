const mongoose = require('mongoose');

const connectDB = async () => {
    try {
        if (!process.env.MONGO_URL || process.env.MONGO_URL === 'your_mongodb_connection_string') {
            console.warn('MONGO_URL is not set properly, skipping DB connection to avoid crash');
            return;
        }
        const conn = await mongoose.connect(process.env.MONGO_URL);
        console.log(`MongoDB Connected: ${conn.connection.host}`);
    } catch (error) {
        console.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

module.exports = connectDB;
