import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAdminStatus } from '../hooks/useAdminStatus';
import { extractApiError } from '../utils/formatters';
import { Button, InlineAlert, Surface } from '../components/ui';

export function LoginPage() {
  const { loginWithCredentials, claimAdminAccount, launchDemoUserSession } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');

  const {
    loading: adminStatusLoading,
    adminClaimed,
    adminEmailHint,
    passcodeConfigured,
  } = useAdminStatus();
  const [adminName, setAdminName] = useState('WealthWise Admin');
  const [adminEmail, setAdminEmail] = useState('admin@wealthwise.demo');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [adminLoading, setAdminLoading] = useState(false);

  useEffect(() => {
    if (adminEmailHint) {
      setAdminEmail(adminEmailHint);
    }
  }, [adminEmailHint]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await loginWithCredentials(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/app/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Unable to sign in. Check your credentials.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDemoUserLogin = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await launchDemoUserSession();
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Unable to initialize sample user session.'));
    } finally {
      setDemoLoading(false);
    }
  };

  const handleAdminAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setAdminLoading(true);
    try {
      if (adminClaimed && !passcodeConfigured) {
        const user = await loginWithCredentials(adminEmail, adminPassword);
        if (user.role !== 'admin') {
          setError('The entered account does not have administrator privileges.');
          setAdminLoading(false);
          return;
        }
        navigate('/admin', { replace: true });
      } else {
        await claimAdminAccount(adminName, adminEmail, adminPassword, adminPasscode || undefined);
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, 'Administrator sign-in failed.'));
    } finally {
      setAdminLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
      {error && (
        <div className="mb-6">
          <InlineAlert type="error" message={error} />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Standard Sign In */}
        <Surface className="lg:col-span-6 p-6 sm:p-8">
          <h1 className="font-display text-2xl font-semibold text-[#0F2942]">
            Sign in to WealthWise
          </h1>
          <p className="mt-1.5 text-sm text-slate-600">
            Access your personal financial profile, goals, and saved suitability recommendations.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 mb-1">
                Email address
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <Button type="submit" disabled={loading || demoLoading || adminLoading} className="w-full">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>New to WealthWise?</span>
            <Link to="/register" className="font-medium text-teal-800 hover:underline">
              Create a free account →
            </Link>
          </div>
        </Surface>

        {/* Demo Accounts Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* Normal User Demo */}
          <Surface className="p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Demo Account · Normal User
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Account: <span className="font-mono text-slate-700">aarav.sharma@wealthwise.demo</span>
                </p>
              </div>
              <span className="text-xs font-medium text-teal-800">Role: User</span>
            </div>

            <p className="mt-3 text-sm text-slate-600 leading-relaxed">
              Sign in instantly with a complete Indian salaried profile (₹1,25,000 monthly income,
              ₹52,000 expenses), 3 financial goals, 1 demo advisor booking, and Python-scored
              asset recommendations.
            </p>

            <div className="mt-4">
              <Button
                type="button"
                variant="secondary"
                disabled={loading || demoLoading || adminLoading}
                onClick={handleDemoUserLogin}
                className="w-full"
              >
                {demoLoading ? 'Preparing Demo User Workspace...' : 'Sign In as Demo User'}
              </Button>
            </div>
          </Surface>

          {/* Administrator Demo / First-Run Claim */}
          <Surface className="p-6">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  Demo Account · Administrator
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {adminEmailHint ? (
                    <>
                      Claimed email: <span className="font-mono text-slate-700">{adminEmailHint}</span>
                    </>
                  ) : (
                    'First-run setup: claim the administrator account'
                  )}
                </p>
              </div>
              <span className="text-xs font-medium text-[#0F2942]">Role: Admin</span>
            </div>

            {adminStatusLoading ? (
              <p className="mt-4 text-xs text-slate-500">Checking administrator status...</p>
            ) : (
              <form onSubmit={handleAdminAction} className="mt-4 space-y-3">
                {(!adminClaimed || passcodeConfigured) && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="demo-adm-name" className="block text-xs font-medium text-slate-700 mb-1">
                        Admin Name
                      </label>
                      <input
                        id="demo-adm-name"
                        type="text"
                        required
                        minLength={2}
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                    <div>
                      <label htmlFor="demo-adm-email" className="block text-xs font-medium text-slate-700 mb-1">
                        Admin Email
                      </label>
                      <input
                        id="demo-adm-email"
                        type="email"
                        required
                        value={adminEmail}
                        onChange={(e) => setAdminEmail(e.target.value)}
                        className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                      />
                    </div>
                  </div>
                )}

                {adminClaimed && !passcodeConfigured && (
                  <div>
                    <label htmlFor="demo-adm-login-email" className="block text-xs font-medium text-slate-700 mb-1">
                      Administrator Email
                    </label>
                    <input
                      id="demo-adm-login-email"
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="demo-adm-pass" className="block text-xs font-medium text-slate-700 mb-1">
                    {adminClaimed && !passcodeConfigured
                      ? 'Administrator Password'
                      : 'Choose Administrator Password (min 8 chars)'}
                  </label>
                  <input
                    id="demo-adm-pass"
                    type="password"
                    required
                    minLength={8}
                    value={adminPassword}
                    onChange={(e) => setAdminPassword(e.target.value)}
                    placeholder="Enter at least 8 characters"
                    className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                  />
                </div>

                {passcodeConfigured && (
                  <div>
                    <label htmlFor="demo-adm-code" className="block text-xs font-medium text-slate-700 mb-1">
                      Server Admin Passcode
                    </label>
                    <input
                      id="demo-adm-code"
                      type="password"
                      required
                      value={adminPasscode}
                      onChange={(e) => setAdminPasscode(e.target.value)}
                      placeholder="Configured ADMIN_PASSCODE"
                      className="w-full px-3 py-1.5 text-sm border border-slate-300 rounded-lg"
                    />
                  </div>
                )}

                <Button
                  type="submit"
                  variant="outline"
                  disabled={loading || demoLoading || adminLoading}
                  className="w-full"
                >
                  {adminLoading
                    ? 'Verifying...'
                    : adminClaimed && !passcodeConfigured
                      ? 'Sign In to Admin Console'
                      : 'Set Password & Open Admin Console'}
                </Button>
              </form>
            )}
          </Surface>
        </div>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { registerAccount, launchDemoUserSession } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await registerAccount(name, email, password);
      navigate('/app/profile', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Registration failed. Please check your details.'));
    } finally {
      setLoading(false);
    }
  };

  const handleDemo = async () => {
    setError('');
    setDemoLoading(true);
    try {
      await launchDemoUserSession();
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(extractApiError(err, 'Unable to initialize sample session.'));
    } finally {
      setDemoLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <Surface className="p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold text-[#0F2942]">
          Create your WealthWise account
        </h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Build your personal financial profile and generate tailored asset recommendations.
        </p>

        {error && (
          <div className="mt-4">
            <InlineAlert type="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-sm font-medium text-slate-700 mb-1">
              Full name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Deshmukh"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700 mb-1">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@example.com"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700 mb-1">
              Password (minimum 8 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
            />
          </div>

          <Button type="submit" disabled={loading || demoLoading} className="w-full">
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-200 space-y-3">
          <Button
            type="button"
            variant="outline"
            disabled={loading || demoLoading}
            onClick={handleDemo}
            className="w-full"
          >
            {demoLoading ? 'Preparing Demo User...' : 'Sign In as Demo User'}
          </Button>
        </div>

        <p className="mt-6 text-xs text-slate-600 text-center">
          Already registered?{' '}
          <Link to="/login" className="font-medium text-teal-800 hover:underline">
            Sign in here
          </Link>
        </p>
      </Surface>
    </div>
  );
}

export function AdminClaimPage() {
  const { claimAdminAccount, loginWithCredentials } = useAuth();
  const navigate = useNavigate();

  const {
    loading: statusLoading,
    adminClaimed,
    adminEmailHint,
    passcodeConfigured,
  } = useAdminStatus();

  const [name, setName] = useState('WealthWise Admin');
  const [email, setEmail] = useState('admin@wealthwise.demo');
  const [password, setPassword] = useState('');
  const [passcode, setPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (adminEmailHint) {
      setEmail(adminEmailHint);
    }
  }, [adminEmailHint]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (adminClaimed && !passcodeConfigured) {
        const user = await loginWithCredentials(email, password);
        if (user.role !== 'admin') {
          setError('This account does not have administrator privileges.');
          setSubmitting(false);
          return;
        }
        navigate('/admin', { replace: true });
      } else {
        await claimAdminAccount(name, email, password, passcode || undefined);
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(extractApiError(err, 'Administrator verification failed.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <Surface className="p-6 sm:p-8">
        <h1 className="font-display text-2xl font-semibold text-[#0F2942]">
          {adminClaimed && !passcodeConfigured
            ? 'Administrator Sign In'
            : 'First-Run Administrator Setup'}
        </h1>
        <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
          {adminClaimed && !passcodeConfigured
            ? 'An administrator account is already registered. Sign in with administrator credentials to manage articles, advisors, and demo bookings.'
            : 'No administrator account has been configured yet. Create the primary administrator credential to access the Admin Console.'}
        </p>

        {error && (
          <div className="mt-4">
            <InlineAlert type="error" message={error} />
          </div>
        )}

        {statusLoading ? (
          <p className="mt-6 text-sm text-slate-500">Checking administrator status...</p>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {(!adminClaimed || passcodeConfigured) && (
              <div>
                <label htmlFor="adm-name" className="block text-sm font-medium text-slate-700 mb-1">
                  Administrator name
                </label>
                <input
                  id="adm-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            )}

            <div>
              <label htmlFor="adm-email" className="block text-sm font-medium text-slate-700 mb-1">
                Email address
              </label>
              <input
                id="adm-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="adm-password"
                className="block text-sm font-medium text-slate-700 mb-1"
              >
                Password
              </label>
              <input
                id="adm-password"
                type="password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
              />
            </div>

            {passcodeConfigured && (
              <div>
                <label
                  htmlFor="adm-passcode"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Server Admin Bootstrap Passcode
                </label>
                <input
                  id="adm-passcode"
                  type="password"
                  required
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="Configured ADMIN_PASSCODE"
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
                />
              </div>
            )}

            <Button type="submit" disabled={submitting} className="w-full">
              {submitting
                ? 'Verifying...'
                : adminClaimed && !passcodeConfigured
                  ? 'Sign In as Administrator'
                  : 'Create Administrator Account'}
            </Button>
          </form>
        )}

        <p className="mt-6 text-xs text-slate-600 text-center">
          <Link to="/login" className="hover:underline">
            ← Back to standard sign in
          </Link>
        </p>
      </Surface>
    </div>
  );
}
