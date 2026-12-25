const { AsyncLocalStorage } = require('async_hooks');
const mongoose = require('mongoose');

// Demo accounts and real accounts share the same database, but they must never
// see or change each other's data. This remembers who made the current request
// so that every query below can be limited to the right side
const scope = new AsyncLocalStorage();

const queries = [
  'find',
  'findOne',
  'countDocuments',
  'distinct',
  'findOneAndUpdate',
  'findOneAndDelete',
  'updateOne',
  'updateMany',
  'deleteOne',
  'deleteMany',
];

const getFilter = (isDemo) => ({ isSample: isDemo ? true : { $ne: true } });

mongoose.plugin((schema) => {
  schema.add({ isSample: { type: Boolean, select: false } });

  schema.pre(queries, function () {
    const user = scope.getStore();
    // There is no user for things like logging in or resetting the demo data
    if (!user) return;

    this.where(getFilter(user.isDemo));

    if (this.op.endsWith('Update') || this.op.startsWith('update')) {
      this.set({ isSample: user.isDemo });
    }
  });

  schema.pre('aggregate', function () {
    const user = scope.getStore();
    if (user) this.pipeline().unshift({ $match: getFilter(user.isDemo) });
  });

  schema.pre('save', function () {
    const user = scope.getStore();
    if (user && this.isNew) this.isSample = user.isDemo;
  });
});

// Runs the rest of the request on behalf of the given user
const runAs = (user, callback) =>
  scope.run({ isDemo: Boolean(user.isDemo) }, callback);

module.exports = { runAs };
