const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const prisma = require('../../config/db');
const { generateOtp, hashOtp, verifyOtp } = require('../../utils/otp');
const { sendOtpEmail } = require('../../utils/email');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../../utils/jwt');
const { platform } = require('../../config/env');
const logger = require('../../utils/logger');

const generateMemberId = () => {
  const prefix = 'KK';
  const year = new Date().getFullYear().toString().slice(-2);
  const random = Math.floor(10000 + Math.random() * 90000);
  return `${prefix}${year}${random}`;
};

const generateReferralCode = () => {
  return crypto.randomBytes(4).toString('hex').toUpperCase();
};

const signup = async ({ name, email, mobile, password, referralCode }) => {
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    if (existing.isVerified) {
      throw Object.assign(new Error('Email already registered'), { statusCode: 409 });
    }
    await prisma.user.delete({ where: { email } });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  let memberId = generateMemberId();

  while (await prisma.user.findUnique({ where: { memberId } })) {
    memberId = generateMemberId();
  }

  let referredById = null;
  if (referralCode) {
    const referrer = await prisma.user.findUnique({ where: { referralCode } });
    if (referrer) referredById = referrer.id;
  }

  const user = await prisma.user.create({
    data: {
      name,
      email,
      mobile,
      passwordHash,
      memberId,
      referralCode: generateReferralCode(),
      referredBy: referredById,
    },
  });

  const otp = generateOtp();
  const codeHash = await hashOtp(otp);

  await prisma.otp.create({
    data: {
      userId: user.id,
      codeHash,
      type: 'SIGNUP',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  await sendOtpEmail({ to: email, name, otp, type: 'SIGNUP' });

  logger.info(`Signup initiated for ${email}`);
  return { message: 'OTP sent to your email. Please verify your account.' };
};

const verifyOtpAndActivate = async ({ email, otp, type }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw Object.assign(new Error('User not found'), { statusCode: 404 });

  const otpRecord = await prisma.otp.findFirst({
    where: {
      userId: user.id,
      type,
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord) {
    throw Object.assign(new Error('OTP expired or invalid'), { statusCode: 400 });
  }

  const valid = await verifyOtp(otp, otpRecord.codeHash);
  if (!valid) throw Object.assign(new Error('Incorrect OTP'), { statusCode: 400 });

  await prisma.otp.update({ where: { id: otpRecord.id }, data: { used: true } });

  if (type === 'SIGNUP') {
    await prisma.user.update({
      where: { id: user.id },
      data: { isVerified: true },
    });

    await prisma.wallet.create({
      data: {
        userId: user.id,
        creditBalance: platform.signupBonus,
      },
    });

    if (user.referredBy) {
      await prisma.wallet.updateMany({
        where: { userId: user.referredBy },
        data: { creditBalance: { increment: platform.referralBonus } },
      });
      await prisma.wallet.update({
        where: { userId: user.id },
        data: { creditBalance: { increment: platform.referralBonus } },
      });
    }
  }

  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  const refreshToken = signRefreshToken({ userId: user.id });

  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      memberId: user.memberId,
      role: user.role,
    },
  };
};

const login = async ({ email, password, ip }) => {
  const recentFailures = await prisma.loginAttempt.count({
    where: {
      email,
      success: false,
      createdAt: { gt: new Date(Date.now() - 15 * 60 * 1000) },
    },
  });

  if (recentFailures >= 5) {
    throw Object.assign(
      new Error('Too many failed attempts. Try again after 15 minutes.'),
      { statusCode: 429 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) {
    await prisma.loginAttempt.create({
      data: { email, ip, success: false },
    });
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  if (!user.isVerified) {
    throw Object.assign(new Error('Please verify your email before logging in'), { statusCode: 403 });
  }

  if (user.isBanned) {
    throw Object.assign(new Error('Your account has been suspended'), { statusCode: 403 });
  }

  const passwordMatch = await bcrypt.compare(password, user.passwordHash);

  await prisma.loginAttempt.create({
    data: { userId: user.id, email, ip, success: passwordMatch },
  });

  if (!passwordMatch) {
    throw Object.assign(new Error('Invalid email or password'), { statusCode: 401 });
  }

  const accessToken = signAccessToken({ userId: user.id, role: user.role });
  const refreshToken = signRefreshToken({ userId: user.id });

  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      tokenHash,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  logger.info(`User logged in: ${email}`);

  return {
    accessToken,
    refreshToken,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      memberId: user.memberId,
      role: user.role,
      avatar: user.avatar,
    },
  };
};

const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) {
    throw Object.assign(new Error('Refresh token required'), { statusCode: 401 });
  }

  const decoded = verifyRefreshToken(refreshToken);
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');

  const stored = await prisma.refreshToken.findUnique({ where: { tokenHash } });

  if (!stored || stored.isRevoked || stored.expiresAt < new Date()) {
    throw Object.assign(new Error('Invalid or expired refresh token'), { statusCode: 401 });
  }

  const accessToken = signAccessToken({ userId: decoded.userId, role: decoded.role });
  return { accessToken };
};

const forgotPassword = async ({ email }) => {
  const user = await prisma.user.findUnique({ where: { email } });

  if (!user) return { message: 'If this email exists, an OTP has been sent.' };

  const otp = generateOtp();
  const codeHash = await hashOtp(otp);

  await prisma.otp.create({
    data: {
      userId: user.id,
      codeHash,
      type: 'RESET',
      expiresAt: new Date(Date.now() + 5 * 60 * 1000),
    },
  });

  await sendOtpEmail({ to: email, name: user.name, otp, type: 'RESET' });

  return { message: 'If this email exists, an OTP has been sent.' };
};

const resetPassword = async ({ email, otp, newPassword }) => {
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw Object.assign(new Error('Invalid request'), { statusCode: 400 });

  const otpRecord = await prisma.otp.findFirst({
    where: {
      userId: user.id,
      type: 'RESET',
      used: false,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!otpRecord) {
    throw Object.assign(new Error('OTP expired or invalid'), { statusCode: 400 });
  }

  const valid = await verifyOtp(otp, otpRecord.codeHash);
  if (!valid) throw Object.assign(new Error('Incorrect OTP'), { statusCode: 400 });

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
  await prisma.otp.update({ where: { id: otpRecord.id }, data: { used: true } });
  await prisma.refreshToken.updateMany({
    where: { userId: user.id },
    data: { isRevoked: true },
  });

  return { message: 'Password reset successful. Please log in.' };
};

const logout = async (refreshToken) => {
  if (!refreshToken) return;
  const tokenHash = crypto.createHash('sha256').update(refreshToken).digest('hex');
  await prisma.refreshToken.updateMany({
    where: { tokenHash },
    data: { isRevoked: true },
  });
};

module.exports = {
  signup,
  verifyOtpAndActivate,
  login,
  refreshAccessToken,
  forgotPassword,
  resetPassword,
  logout,
};