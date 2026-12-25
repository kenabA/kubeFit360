const express = require('express');
const catchAsync = require('../utils/catchAsync');
const resetDemo = require('../dev-data/demoData');

const router = express.Router();

// Called once a day by Vercel. It is safe to be public since it does nothing
// if the demo data has already been reset recently
router.get(
  '/reset',
  catchAsync(async (req, res) => {
    const message = await resetDemo();
    res.status(200).json({ status: 'success', message });
  }),
);

module.exports = router;
