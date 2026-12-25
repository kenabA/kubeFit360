const dotenv = require('dotenv');

dotenv.config({ path: `${__dirname}/../config.env` });

const connectDB = require('../utils/connectDB');
const resetDemo = require('./demoData');
const createAdmin = require('./createAdmin');

// A problem with the database should never stop the website from deploying
const seed = async () => {
  if (!process.env.MONGODB_URI && !process.env.DATABASE) {
    console.log(
      'Skipped the database setup, the database URL has not been set',
    );
    return;
  }

  try {
    await connectDB();
    console.log(await resetDemo());
    console.log(await createAdmin());
  } catch (err) {
    console.error('Could not set up the database:', err.message);
  }
};

seed().then(() => process.exit(0));
