const router = require('express').Router();
const {
  signupController,
  verifyOtpController,
  loginController,
  refreshController,
  forgotPasswordController,
  resetPasswordController,
  logoutController,
} = require('./auth.controller');
const validate = require('../../middleware/validate.middleware');
const { authLimiter } = require('../../middleware/rateLimit.middleware');
const {
  signupSchema,
  verifyOtpSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} = require('./auth.schema');

router.post('/signup', authLimiter, validate(signupSchema), signupController);
router.post('/verify-otp', authLimiter, validate(verifyOtpSchema), verifyOtpController);
router.post('/login', authLimiter, validate(loginSchema), loginController);
router.post('/refresh', refreshController);
router.post('/forgot-password', authLimiter, validate(forgotPasswordSchema), forgotPasswordController);
router.post('/reset-password', authLimiter, validate(resetPasswordSchema), resetPasswordController);
router.post('/logout', logoutController);

module.exports = router;