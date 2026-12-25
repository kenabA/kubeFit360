// Escapes the special characters, as a search like "(" is not a valid regex
module.exports = (search) => ({
  $regex: String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  $options: 'i',
});
