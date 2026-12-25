const dotenv = require('dotenv');

dotenv.config({ path: `${__dirname}/../config.env` });

const connectDB = require('../utils/connectDB');
const resetDemo = require('./demoData');

// A problem with the demo data should never stop the website from deploying
const seed = async () => {
  if (!process.env.MONGODB_URI && !process.env.DATABASE) {
    console.log('Skipped the demo data, the database URL has not been set');
    return;
  }

  try {
    await connectDB();
    console.log(await resetDemo());
  } catch (err) {
    console.error('Could not add the demo data:', err.message);
  }
};

seed().then(() => process.exit(0));
