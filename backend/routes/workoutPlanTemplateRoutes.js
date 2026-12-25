const express = require('express');
const {
  protect,
  restrictTo,
  blockDemo,
} = require('../controller/authController');

const {
  getAllWorkoutPlanTemplates,
  createWorkoutPlanTemplate,
  deleteAllWorkoutPlanTemplate,
  deleteWorkoutPlanTemplate,
} = require('../controller/workoutPlanTemplateController');

const router = express.Router();

router.use(protect);
router.use(restrictTo('admin', 'trainer'));
router
  .route('/')
  .get(getAllWorkoutPlanTemplates)
  .post(createWorkoutPlanTemplate)
  .delete(restrictTo('admin'), blockDemo, deleteAllWorkoutPlanTemplate);

router.route('/:id').delete(deleteWorkoutPlanTemplate);

module.exports = router;
