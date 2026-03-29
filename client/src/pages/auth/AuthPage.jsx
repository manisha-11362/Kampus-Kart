import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import CampusIllustration from '../../assets/CampusIllustration';
import authService from '../../services/auth.service';
import useAuthStore from '../../store/authStore';

const VIEWS = {
  LOGIN: 'login',
  SIGNUP: 'signup',
  OTP: 'otp',
  FORGOT: 'forgot',
  RESET: 'reset',
};

const AuthPage = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuthStore();

  const [view, setView] = useState(VIEWS.LOGIN);
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpType, setOtpType] = useState('SIGNUP');

  const [form, setForm] = useState({
    name: '',
    email: '',
    mobile: '',
    password: '',
    confirmPassword: '',
    otp: '',
    newPassword: '',
    referralCode: '',
  });

  const [errors, setErrors] = useState({});

  const set = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSignup = async () => {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (form.password !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await authService.signup({
        name: form.name,
        email: form.email,
        mobile: form.mobile || undefined,
        password: form.password,
        referralCode: form.referralCode || undefined,
      });
      setPendingEmail(form.email);
      setOtpType('SIGNUP');
      toast.success('OTP sent to your email');
      setView(VIEWS.OTP);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Signup failed');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    const errs = {};
    if (!form.email.trim()) errs.email = 'Email is required';
    if (!form.password) errs.password = 'Password is required';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      const res = await authService.login({
        email: form.email,
        password: form.password,
      });
      const { accessToken, user } = res.data.data;
      setAuth(user, accessToken);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}`);
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!form.otp || form.otp.length !== 6) {
      return setErrors({ otp: 'Enter the 6-digit OTP' });
    }

    setLoading(true);
    try {
      const res = await authService.verifyOtp({
        email: pendingEmail,
        otp: form.otp,
        type: otpType,
      });

      if (otpType === 'SIGNUP') {
        const { accessToken, user } = res.data.data;
        setAuth(user, accessToken);
        toast.success(`Welcome to Kampus Kart, ${user.name.split(' ')[0]}!`);
        navigate('/');
      } else {
        setView(VIEWS.RESET);
        toast.success('OTP verified. Set your new password.');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!form.email.trim()) {
      return setErrors({ email: 'Email is required' });
    }

    setLoading(true);
    try {
      await authService.forgotPassword({ email: form.email });
      setPendingEmail(form.email);
      setOtpType('RESET');
      toast.success('OTP sent if this email exists');
      setView(VIEWS.OTP);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    const errs = {};
    if (!form.newPassword) errs.newPassword = 'Password is required';
    if (form.newPassword !== form.confirmPassword)
      errs.confirmPassword = 'Passwords do not match';
    if (Object.keys(errs).length) return setErrors(errs);

    setLoading(true);
    try {
      await authService.resetPassword({
        email: pendingEmail,
        otp: form.otp,
        newPassword: form.newPassword,
      });
      toast.success('Password reset successful. Please log in.');
      setView(VIEWS.LOGIN);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  const viewTitles = {
    [VIEWS.LOGIN]: 'Sign in to your campus',
    [VIEWS.SIGNUP]: 'Create your account',
    [VIEWS.OTP]: 'Enter verification code',
    [VIEWS.FORGOT]: 'Reset your password',
    [VIEWS.RESET]: 'Set new password',
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'var(--bg-base)' }}
    >
      <div
        className="w-full max-w-4xl rounded-2xl overflow-hidden flex shadow-sm"
        style={{
          border: '0.5px solid var(--border)',
          background: 'var(--bg-surface)',
          minHeight: '560px',
        }}
      >
        {/* Left Panel — Illustration */}
        <div
          className="hidden md:flex flex-col items-center justify-center w-[42%] p-10 gap-6"
          style={{ background: 'var(--bg-tint)', borderRight: '0.5px solid var(--border-green)' }}
        >
          <CampusIllustration />
          <div className="text-center">
            <p
              className="text-sm font-medium mb-1"
              style={{ color: 'var(--accent-dark)' }}
            >
              Buy · Sell · Rent · Lend
            </p>
            <p
              className="text-xs"
              style={{ color: 'var(--text-muted)' }}
            >
              Your campus marketplace
            </p>
          </div>
        </div>

        {/* Right Panel — Forms */}
        <div className="flex-1 flex flex-col justify-center px-8 py-10 md:px-12">

          {/* Logo */}
          <div className="flex items-center gap-2 mb-2">
            <div
              className="w-7 h-7 rounded-lg flex items-center justify-center text-sm"
              style={{ background: 'var(--accent)' }}
            >
              🎓
            </div>
            <span
              className="text-base font-semibold tracking-wide"
              style={{ color: 'var(--text-primary)' }}
            >
              KAMPUS{' '}
              <span style={{ color: 'var(--accent)', fontWeight: 400 }}>
                KART
              </span>
            </span>
          </div>

          <p
            className="text-xs mb-6"
            style={{ color: 'var(--text-muted)' }}
          >
            {viewTitles[view]}
          </p>

          {/* Login/Signup Tabs */}
          {(view === VIEWS.LOGIN || view === VIEWS.SIGNUP) && (
            <div
              className="flex mb-6"
              style={{ borderBottom: '1px solid var(--border)' }}
            >
              {[VIEWS.LOGIN, VIEWS.SIGNUP].map((v) => (
                <button
                  key={v}
                  onClick={() => {
                    setView(v);
                    setErrors({});
                  }}
                  className="text-sm px-4 pb-2 capitalize transition-colors duration-150"
                  style={{
                    color: view === v ? 'var(--accent)' : 'var(--text-muted)',
                    borderBottom: view === v
                      ? '2px solid var(--accent)'
                      : '2px solid transparent',
                    marginBottom: '-1px',
                    fontWeight: view === v ? 500 : 400,
                    background: 'transparent',
                    border: 'none',
                    borderBottom: view === v
                      ? '2px solid var(--accent)'
                      : '2px solid transparent',
                    cursor: 'pointer',
                  }}
                >
                  {v === VIEWS.LOGIN ? 'Login' : 'Sign Up'}
                </button>
              ))}
            </div>
          )}

          {/* LOGIN FORM */}
          {view === VIEWS.LOGIN && (
            <div className="flex flex-col gap-4">
              <Input
                label="Email"
                type="email"
                placeholder="roll@college.ac.in"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
                required
              />
              <Input
                label="Password"
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={set('password')}
                error={errors.password}
                required
              />
              <div className="flex justify-end -mt-2">
                <button
                  onClick={() => {
                    setView(VIEWS.FORGOT);
                    setErrors({});
                  }}
                  className="text-xs"
                  style={{
                    color: 'var(--accent)',
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                  }}
                >
                  Forgot password?
                </button>
              </div>
              <Button
                fullWidth
                loading={loading}
                onClick={handleLogin}
              >
                Sign In
              </Button>
              <div className="flex items-center gap-3 my-1">
                <div style={{ flex: 1, height: '0.5px', background: 'var(--border)' }} />
                <span className="text-xs" style={{ color: 'var(--text-muted)' }}>or</span>
                <div style={{ flex: 1, height: '0.5px', background: 'var(--border)' }} />
              </div>
              <Button variant="outline" fullWidth>
                Try Demo Mode
              </Button>
            </div>
          )}

          {/* SIGNUP FORM */}
          {view === VIEWS.SIGNUP && (
            <div className="flex flex-col gap-3">
              <Input
                label="Full Name"
                placeholder="Your full name"
                value={form.name}
                onChange={set('name')}
                error={errors.name}
                required
              />
              <Input
                label="Email"
                type="email"
                placeholder="roll@college.ac.in"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
                required
              />
              <Input
                label="Mobile (optional)"
                type="tel"
                placeholder="10-digit mobile number"
                value={form.mobile}
                onChange={set('mobile')}
                error={errors.mobile}
              />
              <Input
                label="Password"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.password}
                onChange={set('password')}
                error={errors.password}
                required
              />
              <Input
                label="Confirm Password"
                type="password"
                placeholder="Repeat your password"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                error={errors.confirmPassword}
                required
              />
              <Input
                label="Referral Code (optional)"
                placeholder="Enter referral code"
                value={form.referralCode}
                onChange={set('referralCode')}
              />
              <Button
                fullWidth
                loading={loading}
                onClick={handleSignup}
                className="mt-1"
              >
                Create Account
              </Button>
            </div>
          )}

          {/* OTP FORM */}
          {view === VIEWS.OTP && (
            <div className="flex flex-col gap-4">
              <div
                className="p-4 rounded-lg text-sm"
                style={{
                  background: 'var(--bg-tint)',
                  border: '0.5px solid var(--border-green)',
                  color: 'var(--text-secondary)',
                }}
              >
                OTP sent to <strong style={{ color: 'var(--accent)' }}>{pendingEmail}</strong>.
                Check your inbox and spam folder.
              </div>
              <Input
                label="6-Digit OTP"
                placeholder="Enter OTP"
                value={form.otp}
                onChange={set('otp')}
                error={errors.otp}
                required
              />
              <Button fullWidth loading={loading} onClick={handleVerifyOtp}>
                Verify OTP
              </Button>
              <button
                onClick={() => {
                  setView(otpType === 'SIGNUP' ? VIEWS.SIGNUP : VIEWS.FORGOT);
                  setErrors({});
                }}
                className="text-xs text-center"
                style={{
                  color: 'var(--text-muted)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Go back
              </button>
            </div>
          )}

          {/* FORGOT PASSWORD FORM */}
          {view === VIEWS.FORGOT && (
            <div className="flex flex-col gap-4">
              <Input
                label="Email"
                type="email"
                placeholder="roll@college.ac.in"
                value={form.email}
                onChange={set('email')}
                error={errors.email}
                required
              />
              <Button fullWidth loading={loading} onClick={handleForgotPassword}>
                Send OTP
              </Button>
              <button
                onClick={() => {
                  setView(VIEWS.LOGIN);
                  setErrors({});
                }}
                className="text-xs text-center"
                style={{
                  color: 'var(--text-muted)',
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                }}
              >
                Back to login
              </button>
            </div>
          )}

          {/* RESET PASSWORD FORM */}
          {view === VIEWS.RESET && (
            <div className="flex flex-col gap-4">
              <Input
                label="New Password"
                type="password"
                placeholder="Min 8 chars, 1 uppercase, 1 number"
                value={form.newPassword}
                onChange={set('newPassword')}
                error={errors.newPassword}
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                placeholder="Repeat new password"
                value={form.confirmPassword}
                onChange={set('confirmPassword')}
                error={errors.confirmPassword}
                required
              />
              <Button fullWidth loading={loading} onClick={handleResetPassword}>
                Reset Password
              </Button>
            </div>
          )}

        </div>
      </div>
    </div>
  );
};

export default AuthPage;