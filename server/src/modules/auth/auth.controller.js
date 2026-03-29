const authService = require('./auth.service');
const { success, error } = require('../../utils/apiResponse');

const signupController = async (req, res, next) => {
  try {
    const result = await authService.signup(req.body);
    return success(res, result, result.message, 201);
  } catch (err) {
    next(err);
  }
};

const verifyOtpController = async (req, res, next) => {
  try {
    const result = await authService.verifyOtpAndActivate(req.body);
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return success(res, {
      accessToken: result.accessToken,
      user: result.user,
    }, 'Account verified successfully');
  } catch (err) {
    next(err);
  }
};

const loginController = async (req, res, next) => {
  try {
    const ip = req.ip || req.headers['x-forwarded-for'];
    const result = await authService.login({ ...req.body, ip });
    res.cookie('refreshToken', result.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return success(res, {
      accessToken: result.accessToken,
      user: result.user,
    }, 'Login successful');
  } catch (err) {
    next(err);
  }
};

const refreshController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    const result = await authService.refreshAccessToken(refreshToken);
    return success(res, result, 'Token refreshed');
  } catch (err) {
    next(err);
  }
};

const forgotPasswordController = async (req, res, next) => {
  try {
    const result = await authService.forgotPassword(req.body);
    return success(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

const resetPasswordController = async (req, res, next) => {
  try {
    const result = await authService.resetPassword(req.body);
    return success(res, null, result.message);
  } catch (err) {
    next(err);
  }
};

const logoutController = async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    await authService.logout(refreshToken);
    res.clearCookie('refreshToken');
    return success(res, null, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

module.exports = {
  signupController,
  verifyOtpController,
  loginController,
  refreshController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
};