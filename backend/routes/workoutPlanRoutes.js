const express = require('express');
const {
  protect,
  blockDemo,
  restrictTo,
  restrictToSelfOr,
} = require('../controller/authController');
const {
  createWorkoutPlan,
  getWorkoutPlan,
  getAllWorkoutPlan,
  deleteAllWorkoutPlan,
  deleteWorkoutPlan,
  getWorkoutPlanByMemberId,
  getMonthlyStatsByTrainer,
  // getWorkoutPlanByReqId,
} = require('../controller/workoutPlanController');

const router = express.Router();

router.use(protect);
router
  .route('/')
  .post(restrictTo('trainer'), createWorkoutPlan)
  .get(restrictTo('trainer', 'admin'), getAllWorkoutPlan)
  .delete(restrictTo('admin'), blockDemo, deleteAllWorkoutPlan);

router.route('/stats').get(restrictTo('trainer'), getMonthlyStatsByTrainer);

router
  .route('/:id')
  .get(restrictTo('member', 'admin', 'trainer'), getWorkoutPlan)
  .delete(restrictTo('admin', 'trainer', 'member'), deleteWorkoutPlan);

router
  .route('/member/:id')
  .get(restrictToSelfOr('admin', 'trainer'), getWorkoutPlanByMemberId);

module.exports = router;
