const express = require('express');
const {
  inputWeight,
  getWeights,
  seedLast6MonthsWeights,
  deleteAllWeights,
} = require('../controller/weightLogController');
const { protect, restrictTo } = require('../controller/authController');
const router = express.Router();

router.use(protect);

router
  .route('/')
  .post(restrictTo('member'), inputWeight)
  .get(getWeights)
  .delete(restrictTo('member'), deleteAllWeights);

// Only for filling in dummy data while developing
if (process.env.NODE_ENV === 'development') {
  router.post('/seed-last-6-months', seedLast6MonthsWeights);
}

module.exports = router;
