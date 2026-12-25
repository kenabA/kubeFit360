// Falls back to the domain that Vercel gives to the project
const getSiteUrl = () =>
  process.env.PROD_URL ||
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;

module.exports = getSiteUrl;
