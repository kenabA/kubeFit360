const dotenv = require('dotenv');

// Converts the config.env file to environmental variables
dotenv.config({ path: './config.env' });

const connectDB = require('./utils/connectDB');

connectDB();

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
