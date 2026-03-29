const { Resend } = require('resend');
const { resend: resendConfig } = require('./env');

const resend = new Resend(resendConfig.apiKey);

module.exports = resend;