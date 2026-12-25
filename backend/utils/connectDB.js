const mongoose = require('mongoose');

// Vercel reuses the same instance for multiple requests, so the connection is
// kept here instead of opening a new one each time
let connection;

const connectDB = async () => {
  if (!connection) {
    // MONGODB_URI is used in production, DATABASE is for the local config.env
    const uri =
      process.env.MONGODB_URI ||
      process.env.DATABASE?.replace(
        '<PASSWORD>',
        process.env.DATABASE_PASSWORD,
      );

    if (!uri) throw new Error('The database URL has not been set');

    connection = mongoose.connect(uri, { serverSelectionTimeoutMS: 10000 });
    // Allows the next request to try again if the connection fails
    connection.catch(() => {
      connection = undefined;
    });
  }

  return connection;
};

module.exports = connectDB;
