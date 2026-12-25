// esewajs is an ES module, so it cannot be loaded with require on Vercel
const loadEsewa = () => import('esewajs');

module.exports = loadEsewa;
