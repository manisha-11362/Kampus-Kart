const resend = require('../config/email');
const { resend: resendConfig, platform } = require('../config/env');
const logger = require('./logger');

const sendOtpEmail = async ({ to, name, otp, type }) => {
  const subjects = {
    SIGNUP: `Verify your ${platform.name} account`,
    RESET: `Reset your ${platform.name} password`,
    LOGIN: `Your ${platform.name} login OTP`,
  };

  const intros = {
    SIGNUP: 'Thanks for signing up. Use the OTP below to verify your account.',
    RESET: 'You requested a password reset. Use the OTP below.',
    LOGIN: 'Use the OTP below to log in to your account.',
  };

  try {
    await resend.emails.send({
      from: resendConfig.from,
      to,
      subject: subjects[type],
      html: `
        <div style="font-family: Inter, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px;">
          <h2 style="color: #1a2818; font-size: 20px; font-weight: 600; margin-bottom: 8px;">
            ${platform.name}
          </h2>
          <p style="color: #7a9e84; font-size: 14px; margin-bottom: 24px;">
            Hi ${name}, ${intros[type]}
          </p>
          <div style="background: #edf5ee; border-radius: 8px; padding: 24px; text-align: center; margin-bottom: 24px;">
            <p style="color: #7a9e84; font-size: 12px; margin-bottom: 8px; letter-spacing: 0.05em;">
              YOUR OTP CODE
            </p>
            <p style="color: #1a4028; font-size: 36px; font-weight: 600; letter-spacing: 0.15em; margin: 0;">
              ${otp}
            </p>
          </div>
          <p style="color: #a09080; font-size: 12px;">
            This code expires in 5 minutes. Do not share it with anyone.
          </p>
        </div>
      `,
    });
    logger.info(`OTP email sent to ${to}`);
  } catch (err) {
    logger.error(`Failed to send OTP email to ${to}: ${err.message}`);
    throw new Error('Failed to send email');
  }
};

module.exports = { sendOtpEmail };