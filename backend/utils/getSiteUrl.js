// Used for the links in the emails and for coming back from eSewa
const getSiteUrl = () =>
  process.env.PROD_URL || 'https://kubefit.kenab.com.np';

module.exports = getSiteUrl;
