const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Converts the config.env file to environmental variables
dotenv.config({ path: './config.env' });

// MONGODB_URI is set by the Atlas integration on Vercel
const DB =
  process.env.MONGODB_URI ||
  process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD);

async function main() {
  await mongoose.connect(DB);
}

main();

const app = require('./app');

const port = process.env.PORT;

const server = app.listen(port, () => {
  console.log(`App running on port ${port}`);
});

process.on('unhandledRejection', (err) => {
  console.log(err.name, err.message);
  console.log('UNHANDLER REJECTION! 💥 Shutting Down...');
  server.close(() => {
    process.exit(1);
  });
});
