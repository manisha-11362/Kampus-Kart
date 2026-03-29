const Razorpay = require('razorpay');
const { razorpay: razorpayConfig } = require('./env');

const razorpay = new Razorpay({
  key_id: razorpayConfig.keyId,
  key_secret: razorpayConfig.keySecret,
});

module.exports = razorpay;