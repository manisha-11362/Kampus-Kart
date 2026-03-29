const bcrypt = require('bcryptjs');
const crypto = require('crypto');

const generateOtp = () => {
  return crypto.randomInt(100000, 999999).toString();
};

const hashOtp = async (otp) => {
  return bcrypt.hash(otp, 10);
};

const verifyOtp = async (otp, hash) => {
  return bcrypt.compare(otp, hash);
};

module.exports = { generateOtp, hashOtp, verifyOtp };