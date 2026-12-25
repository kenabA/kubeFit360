const mongoose = require('mongoose');

const weightLogSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Client',
    required: true,
  },
  weight: {
    type: Number,
    required: true,
  },
  loggedAt: {
    type: String,
    required: true,
  },
});

const WeightLog = mongoose.model('WeightLog', weightLogSchema);

module.exports = { WeightLog };
