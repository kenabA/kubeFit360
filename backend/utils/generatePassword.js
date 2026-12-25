const crypto = require('crypto');

// Leaves out the characters that look the same, like 0 and o or 1 and l
const CHARACTERS = 'abcdefghijkmnpqrstuvwxyz23456789';

const randomPart = (length) =>
  Array.from(
    { length },
    () => CHARACTERS[crypto.randomInt(CHARACTERS.length)],
  ).join('');

// Creates a different password for each user, like "Fit-k7mq-x4hr-9tzp"
module.exports = () =>
  `Fit-${randomPart(4)}-${randomPart(4)}-${randomPart(4)}`;
