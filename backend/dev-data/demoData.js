require('../utils/demoScope');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/userModal');
const Client = require('../models/clientModal');
const Equipment = require('../models/equipmentModal');
const RecentActivity = require('../models/activitiesModal');
const Notice = require('../models/noticesModal');
const Transaction = require('../models/transactionModel');
const { WeightLog } = require('../models/weightLogModal');
const WorkoutPlan = require('../models/workoutPlanModal');
const WorkoutPlanRequests = require('../models/workoutPlanReqModal');
const WorkoutPlanTemplate = require('../models/workoutPlanTemplateModal');
const membershipPlans = require('../utils/membershipPlans');

const DAY = 24 * 60 * 60 * 1000;
const RESET_AFTER = 20 * 60 * 60 * 1000;

const daysFromNow = (days) => new Date(Date.now() + days * DAY);
const id = () => new mongoose.Types.ObjectId();

// Inserted directly so that the dates can be in the past
const insert = (Model, docs) =>
  Model.collection.insertMany(
    docs.map((doc) => ({
      _id: id(),
      createdAt: new Date(),
      updatedAt: new Date(),
      __v: 0,
      isSample: true,
      ...doc,
    })),
  );

const PLAN = `<h2>Beginner Strength Plan</h2><p>Rest for 60 to 90 seconds between each set.</p><h3>Monday, Upper Body</h3><ul><li><p>Bench Press, 3 x 10</p></li><li><p>Lat Pulldown, 3 x 12</p></li><li><p>Shoulder Press, 3 x 10</p></li></ul><h3>Wednesday, Lower Body</h3><ul><li><p>Squats, 3 x 10</p></li><li><p>Leg Press, 3 x 12</p></li><li><p>Calf Raises, 3 x 15</p></li></ul><h3>Friday, Cardio and Core</h3><ul><li><p>Treadmill, 20 minutes</p></li><li><p>Plank, 3 x 45 seconds</p></li></ul>`;

const addDemoData = async () => {
  // Nobody knows this password, demo accounts are only used from demoLogin
  const password = await bcrypt.hash(
    crypto.randomBytes(32).toString('hex'),
    10,
  );

  const person = (name, role, i, extra) => ({
    _id: id(),
    name,
    email: `${name.toLowerCase().replace(/ /g, '.')}@example.com`,
    phoneNumber: 9800000000 + i,
    birthDate: new Date(1990 + (i % 12), i % 12, 1 + i),
    gender: i % 2 ? 'female' : 'male',
    address: ['Kathmandu', 'Lalitpur', 'Bhaktapur', 'Pokhara'][i % 4],
    role,
    status: 'active',
    password,
    joinDate: daysFromNow(-150 + i * 5),
    createdAt: daysFromNow(-150 + i * 5),
    ...extra,
    // Stays the same after each reset so that nobody gets logged out
    ...(extra?.isDemo && {
      _id: new mongoose.Types.ObjectId(String(i).padStart(24, '0')),
    }),
  });

  const admin = person('Demo Admin', 'admin', 1, {
    isDemo: true,
    // Used to know when the demo data was last reset
    createdAt: new Date(),
  });
  const trainer = person('Demo Trainer', 'trainer', 2, { isDemo: true });
  const maintainer = person('Demo Maintainer', 'maintainer', 3, {
    isDemo: true,
  });
  const staff = [
    admin,
    trainer,
    maintainer,
    person('Sujan Thapa', 'trainer', 4),
    person('Anisha Gurung', 'trainer', 5),
    person('Bikash Rai', 'maintainer', 6),
  ];

  const client = (name, i, membershipType, extra) =>
    person(name, 'member', i, {
      __t: 'Client',
      membershipType,
      active: true,
      renewalDate: daysFromNow(10 + i),
      ...extra,
    });

  const member = client('Demo Member', 7, 'enterprise', {
    isDemo: true,
    renewalDate: daysFromNow(62),
  });
  const members = [
    member,
    client('Aarav Shrestha', 8, 'basic'),
    client('Priya Karki', 9, 'enterprise'),
    client('Rohan Tamang', 10, 'basic'),
    client('Sneha Maharjan', 11, 'enterprise'),
    client('Nabin Adhikari', 12, 'basic', {
      active: false,
      renewalDate: daysFromNow(-6),
    }),
    client('Kritika Joshi', 13, 'basic'),
    client('Suman Lama', 14, 'enterprise'),
  ];
  const signUpRequests = ['Prakash Bhatta', 'Rina Magar', 'Dipesh Khadka'].map(
    (name, i) =>
      client(name, 15 + i, i % 2 ? 'enterprise' : 'basic', {
        status: 'pending',
        active: false,
        password: undefined,
        renewalDate: undefined,
        createdAt: daysFromNow(-i),
      }),
  );

  await insert(User, [...staff, ...members, ...signUpRequests]);

  const equipments = [
    ['Treadmill', 'Life Fitness', 'cardio', 'active'],
    ['Rowing Machine', 'Concept2', 'cardio', 'active'],
    ['Spin Bike', 'Schwinn', 'cardio', 'underMaintenance'],
    ['Power Rack', 'Rogue', 'strength', 'active'],
    ['Leg Press', 'Hammer Strength', 'strength', 'active'],
    ['Cable Crossover', 'Matrix', 'strength', 'underMaintenance'],
    ['Adjustable Bench', 'Rogue', 'strength', 'active'],
    ['Smith Machine', 'Matrix', 'strength', 'inactive'],
    ['Stretching Cage', 'Precor', 'flexibility', 'active'],
    ['Foam Roller Set', 'TriggerPoint', 'flexibility', 'active'],
    ['Assault Bike', 'Assault Fitness', 'cardio', 'recommended'],
    ['Pull Up Station', 'Rogue', 'strength', 'recommended'],
  ].map(([equipmentName, brandName, category, status], i) => ({
    _id: id(),
    equipmentName,
    brandName,
    category,
    status,
    serialNumber: `KF-${1001 + i}`,
    description: `${equipmentName} by ${brandName}, used for ${category} training.`,
    installationDate: daysFromNow(-300 + i * 10),
    lastMaintenance: daysFromNow(-40 + i * 2),
    isRecommended: status === 'recommended',
    ...(status === 'recommended' && { recommendedBy: trainer._id }),
    createdAt: daysFromNow(-100 + i),
  }));
  await insert(Equipment, equipments);

  await insert(
    RecentActivity,
    [2, 5, 7, 0, 3].map((index, i) => ({
      activist: i % 2 ? 'Bikash Rai' : maintainer.name,
      entity: equipments[index]._id,
      description: 'status changed to',
      status: equipments[index].status,
      time: daysFromNow(-i),
    })),
  );

  await insert(Notice, [
    {
      title: 'New Year Opening Hours',
      description:
        'The gym will be open from 8 AM to 4 PM on New Year. Regular hours continue from the next day.',
      expiresAt: daysFromNow(14).toISOString(),
    },
    {
      title: 'Steam Sauna Maintenance',
      description:
        'The steam sauna will be closed this Saturday for its monthly maintenance.',
      expiresAt: daysFromNow(5).toISOString(),
      createdAt: daysFromNow(-2),
    },
    {
      title: 'Free Yoga Session',
      description: 'Thank you to everyone who joined the free yoga session.',
      expiresAt: daysFromNow(-3).toISOString(),
      createdAt: daysFromNow(-12),
    },
  ]);

  // One payment per member for each of the last 6 months
  const payment = (user, paidAt, planType, expiresOn) => ({
    user: user._id,
    transaction_uuid: crypto.randomUUID(),
    amount: membershipPlans[planType].price,
    planType,
    status: 'COMPLETE',
    paymentGateway: 'eSewa',
    paidAt,
    expiresOn,
    createdAt: paidAt,
  });
  await insert(Transaction, [
    payment(member, daysFromNow(-28), 'enterprise', member.renewalDate),
    ...[0, 1, 2, 3, 4, 5].flatMap((month) =>
      members
        .slice(1, 7 - (month % 3))
        .map((user, i) =>
          payment(
            user,
            daysFromNow(-month * 30 - i),
            user.membershipType,
            user.renewalDate,
          ),
        ),
    ),
  ]);

  // Slowly goes from 82 kg to around 75 kg
  await insert(
    WeightLog,
    Array.from({ length: 30 }, (_, i) => ({
      user: member._id,
      weight: +(82 - i * 0.24 + (i % 3) * 0.3).toFixed(1),
      loggedAt: daysFromNow(-87 + i * 3).toISOString(),
    })),
  );

  const request = (user, assignedTo, status, daysAgo, extra) => ({
    _id: id(),
    member: user._id,
    trainer: assignedTo._id,
    height: { feet: 5, inches: 8 },
    weight: 75,
    status,
    fitnessLevel: 'beginner',
    bodyType: 'mesomorph',
    workoutTypePreference: ['strength training', 'cardio'],
    workoutGoals: ['Strength', 'General Fitness'],
    preferredWorkoutDays: ['Monday', 'Wednesday', 'Friday'],
    additionalNotes: 'I can train for about an hour on each day.',
    createdAt: daysFromNow(-daysAgo),
    ...extra,
  });

  const generated = [member, members[2], members[4], members[7]].map(
    (user, i) => ({ plan: id(), user, daysAgo: 8 + i * 35 }),
  );
  const generatedRequests = generated.map(({ plan, user, daysAgo }) =>
    request(user, trainer, 'generated', daysAgo, { generatedPlan: plan }),
  );
  await insert(WorkoutPlanRequests, [
    ...generatedRequests,
    request(members[1], trainer, 'pending', 1),
    request(members[3], trainer, 'approved', 2, {
      fitnessLevel: 'intermediate',
    }),
    request(members[6], trainer, 'pending', 0, { workoutGoals: ['Fat Loss'] }),
  ]);
  await insert(
    WorkoutPlan,
    generated.map(({ plan, daysAgo }, i) => ({
      _id: plan,
      request: generatedRequests[i]._id,
      workoutPlan: PLAN,
      createdAt: daysFromNow(-daysAgo + 1),
    })),
  );
  await insert(WorkoutPlanTemplate, [
    { templateName: 'Beginner Strength', template: PLAN },
  ]);
};

// Replaces the demo data with a fresh copy, real data is never touched
const resetDemo = async () => {
  const demoAdmin = await User.findOne({ isDemo: true, role: 'admin' }).select(
    '+isSample',
  );
  // The first version of the demo data was not marked with isSample
  const isOldVersion = demoAdmin && !demoAdmin.isSample;

  if (
    demoAdmin &&
    !isOldVersion &&
    Date.now() - demoAdmin.createdAt < RESET_AFTER
  ) {
    return 'The demo data is already up to date';
  }

  await User.deleteMany(
    isOldVersion ? { email: /@example\.com$/ } : { isSample: true },
  );
  await Promise.all(
    [
      Equipment,
      RecentActivity,
      Notice,
      Transaction,
      WeightLog,
      WorkoutPlan,
      WorkoutPlanRequests,
      WorkoutPlanTemplate,
    ].map((Model) => Model.deleteMany(isOldVersion ? {} : { isSample: true })),
  );
  await addDemoData();
  // Makes sure that the unique fields are ready
  await Promise.all([Client.init(), Equipment.init(), Transaction.init()]);

  return 'The demo data has been reset';
};

module.exports = resetDemo;
