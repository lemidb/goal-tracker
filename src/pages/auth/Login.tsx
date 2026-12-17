import { useState, type FormEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Check,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Target,
} from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { supabase } from '../../lib/supabase';
import { loginSchema, type LoginFormData } from '../../schemas/auth.schema';

export function Login() {
  const { signIn, signInWithOAuth } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const isPasswordReset = searchParams.get('reset') === 'true';
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [oauthLoading, setOauthLoading] = useState<'github' | 'google' | null>(null);
  const [isRecovering, setIsRecovering] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);

  const {
    register,
    handleSubmit,
    getValues,
    trigger,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null);
      await signIn(data.email, data.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to sign in');
    }
  };

  const handleOAuth = async (provider: 'github' | 'google') => {
    try {
      setError(null);
      setOauthLoading(provider);
      await signInWithOAuth(provider);
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to sign in with ${provider}`);
    } finally {
      setOauthLoading(null);
    }
  };

  const handleForgotPassword = async () => {
    if (!(await trigger('email'))) {
      setError('Enter a valid email address above to receive a reset link.');
      return;
    }

    try {
      setError(null);
      setNotice(null);
      setIsRecovering(true);
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(
        getValues('email'),
        { redirectTo: `${window.location.origin}/auth/login?reset=true` },
      );
      if (resetError) throw resetError;
      setNotice('If an account exists for this email, a password reset link is on its way.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send a password reset link');
    } finally {
      setIsRecovering(false);
    }
  };

  const handleUpdatePassword = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters.');
      return;
    }

    try {
      setError(null);
      setIsUpdatingPassword(true);
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) throw updateError;
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update your password');
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  const busy = isSubmitting || oauthLoading !== null || isRecovering;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#101311] text-white selection:bg-lime-300/30">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-48 -top-48 h-[34rem] w-[34rem] rounded-full bg-lime-400/[0.07] blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-64 right-0 h-[36rem] w-[36rem] rounded-full bg-emerald-500/[0.06] blur-[140px]"
      />

      <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col px-5 py-5 sm:px-8 sm:py-8 lg:flex-row lg:items-center lg:gap-16 lg:px-16 lg:py-12">
        <section
          aria-labelledby="welcome-heading"
          className="relative flex min-h-[220px] flex-1 flex-col justify-between overflow-hidden rounded-[1.75rem] border border-white/[0.08] bg-white/[0.025] px-6 py-6 sm:px-9 sm:py-8 lg:min-h-[680px] lg:max-w-[610px] lg:px-12 lg:py-11"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_0%,rgba(163,230,53,0.12),transparent_42%)]"
          />
          <div className="relative">
            <Link to="/auth/login" aria-label="Goal Tracker home" className="inline-flex items-center gap-3 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-lime-200/20 bg-lime-300/10 text-lime-300">
                <Target aria-hidden="true" className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span className="text-[15px] font-semibold tracking-[-0.03em] text-white">
                goal<span className="text-lime-300">tracker</span>
              </span>
            </Link>

            <div className="mt-10 max-w-md sm:mt-12 lg:mt-24">
              <p className="mb-4 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-lime-300">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-300 shadow-[0_0_12px_rgba(190,242,100,0.9)]" />
                Make today count
              </p>
              <h1 id="welcome-heading" className="text-[2.4rem] font-semibold leading-[1.08] tracking-[-0.055em] text-white sm:text-5xl lg:text-[3.5rem]">
                Big goals.
                <br />
                <span className="text-white/45">Small steps.</span>
                <br className="hidden lg:block" />
                <span className="hidden lg:inline">Real progress.</span>
              </h1>
              <p className="mt-4 max-w-sm text-sm leading-6 text-slate-400 sm:mt-5 sm:text-[15px]">
                <span className="sm:hidden">A little progress, every day.</span>
                <span className="hidden sm:inline">
                  Turn the things you care about into a plan you can follow, one focused day at a time.
                </span>
              </p>
            </div>
          </div>

          <div className="relative mt-8 hidden rounded-2xl border border-white/[0.09] bg-[#171c18]/90 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.2)] sm:block lg:mt-12">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-400">THIS WEEK</p>
                <p className="mt-2 text-lg font-semibold tracking-tight text-white">Build a reading habit</p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-lime-300/20 bg-lime-300/[0.08] px-2.5 py-1 text-xs font-medium text-lime-200">
                <span className="h-1.5 w-1.5 rounded-full bg-lime-300" />
                On track
              </span>
            </div>
            <div className="mt-5 flex items-center gap-4">
              <div
                role="img"
                aria-label="Goal is 4 of 5 sessions complete"
                className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10"
              >
                <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-lime-300 to-emerald-300" />
              </div>
              <span className="text-xs font-medium tabular-nums text-slate-300">4 / 5</span>
            </div>
            <div className="mt-5 flex items-center gap-2.5 border-t border-white/[0.07] pt-4 text-xs text-slate-400">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-lime-300/15 text-lime-200">
                <Check aria-hidden="true" className="h-3 w-3" strokeWidth={2.5} />
              </span>
              One more session to reach your weekly milestone
            </div>
          </div>

          <p className="relative mt-7 hidden text-xs text-slate-500 lg:block">
            Progress isn’t perfect. It’s showing up again.
          </p>
        </section>

        <section aria-labelledby="signin-heading" className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center py-10 lg:mx-0 lg:py-12">
          <div className="mb-8 lg:hidden">
            <Link to="/auth/login" aria-label="Goal Tracker home" className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-300">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-lime-200/20 bg-lime-300/10 text-lime-300">
                <Target aria-hidden="true" className="h-[18px] w-[18px]" />
              </span>
              <span className="text-sm font-semibold tracking-tight text-white">
                goal<span className="text-lime-300">tracker</span>
              </span>
            </Link>
            <p className="mt-5 text-sm text-slate-400">Small steps add up. Let’s pick up where you left off.</p>
          </div>

          <header className="mb-8">
            <p className="mb-2 text-xs font-medium uppercase tracking-[0.16em] text-lime-300">
              {isPasswordReset ? 'Almost there' : 'Welcome back'}
            </p>
            <h2 id="signin-heading" className="text-[2rem] font-semibold tracking-[-0.045em] text-white">
              {isPasswordReset ? 'Choose a new password' : 'Sign in to your goals'}
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              {isPasswordReset
                ? 'Make it something secure that you’ll remember.'
                : 'Your next milestone is closer than you think.'}
            </p>
          </header>

          {isPasswordReset ? (
            <form onSubmit={handleUpdatePassword} className="space-y-5">
              <div aria-live="polite" className="min-h-[52px]">
                {error && (
                  <div role="alert" className="rounded-xl border border-rose-400/25 bg-rose-400/[0.08] px-4 py-3 text-sm leading-5 text-rose-200">
                    {error}
                  </div>
                )}
              </div>
              <div>
                <label htmlFor="new-password" className="mb-2 block text-[13px] font-medium text-slate-200">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="h-[52px] w-full rounded-xl border border-white/[0.1] bg-[#171b19] px-4 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/[0.17] focus:border-lime-300/60 focus:ring-4 focus:ring-lime-300/[0.09]"
                />
              </div>
              <button
                type="submit"
                disabled={isUpdatingPassword}
                className="flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 text-sm font-semibold text-[#17200e] shadow-[0_8px_24px_rgba(163,230,53,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-lime-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isUpdatingPassword ? (
                  <>
                    <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                    Updating password…
                  </>
                ) : (
                  'Update password'
                )}
              </button>
            </form>
          ) : (
          <>
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
            <div aria-live="polite" className="min-h-[52px]">
              {error && (
                <div role="alert" className="mb-1 rounded-xl border border-rose-400/25 bg-rose-400/[0.08] px-4 py-3 text-sm leading-5 text-rose-200">
                  {error}
                </div>
              )}
              {notice && (
                <div role="status" className="mb-1 rounded-xl border border-lime-300/20 bg-lime-300/[0.07] px-4 py-3 text-sm leading-5 text-lime-100">
                  {notice}
                </div>
              )}
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-[13px] font-medium text-slate-200">
                Email address
              </label>
              <div className="group relative">
                <Mail aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-lime-300" />
                <input
                  {...register('email')}
                  id="email"
                  type="email"
                  autoComplete="email"
                  aria-invalid={Boolean(errors.email)}
                  aria-describedby={errors.email ? 'email-error' : undefined}
                  placeholder="you@example.com"
                  className="h-[52px] w-full rounded-xl border border-white/[0.1] bg-[#171b19] pl-11 pr-4 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/[0.17] focus:border-lime-300/60 focus:ring-4 focus:ring-lime-300/[0.09] aria-[invalid=true]:border-rose-400/60 aria-[invalid=true]:focus:ring-rose-400/10"
                />
              </div>
              <p id="email-error" className="min-h-5 pt-1 text-xs text-rose-300" aria-live="polite">
                {errors.email?.message ?? ''}
              </p>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between gap-3">
                <label htmlFor="password" className="text-[13px] font-medium text-slate-200">
                  Password
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  disabled={isRecovering}
                  className="rounded text-xs font-medium text-lime-300/90 transition hover:text-lime-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
                >
                  {isRecovering ? 'Sending link…' : 'Forgot password?'}
                </button>
              </div>
              <div className="group relative">
                <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 h-[17px] w-[17px] -translate-y-1/2 text-slate-500 transition-colors group-focus-within:text-lime-300" />
                <input
                  {...register('password')}
                  id="password"
                  type={isPasswordVisible ? 'text' : 'password'}
                  autoComplete="current-password"
                  aria-invalid={Boolean(errors.password)}
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  placeholder="Enter your password"
                  className="h-[52px] w-full rounded-xl border border-white/[0.1] bg-[#171b19] pl-11 pr-12 text-sm text-white outline-none transition duration-200 placeholder:text-slate-600 hover:border-white/[0.17] focus:border-lime-300/60 focus:ring-4 focus:ring-lime-300/[0.09] aria-[invalid=true]:border-rose-400/60 aria-[invalid=true]:focus:ring-rose-400/10"
                />
                <button
                  type="button"
                  onClick={() => setIsPasswordVisible((visible) => !visible)}
                  aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
                  aria-pressed={isPasswordVisible}
                  className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 transition hover:bg-white/[0.06] hover:text-slate-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-lime-300"
                >
                  {isPasswordVisible ? <EyeOff aria-hidden="true" className="h-[17px] w-[17px]" /> : <Eye aria-hidden="true" className="h-[17px] w-[17px]" />}
                </button>
              </div>
              <p id="password-error" className="min-h-5 pt-1 text-xs text-rose-300" aria-live="polite">
                {errors.password?.message ?? ''}
              </p>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="group flex h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-lime-300 px-5 text-sm font-semibold text-[#17200e] shadow-[0_8px_24px_rgba(163,230,53,0.12)] transition duration-200 hover:-translate-y-0.5 hover:bg-lime-200 hover:shadow-[0_10px_30px_rgba(163,230,53,0.2)] active:translate-y-0 active:bg-lime-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-lime-200 disabled:cursor-not-allowed disabled:opacity-70"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle aria-hidden="true" className="h-4 w-4 animate-spin" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign in
                  <ArrowUpRight aria-hidden="true" className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </>
              )}
            </button>
          </form>

          <div className="my-7 flex items-center gap-4" aria-label="Or continue with">
            <span className="h-px flex-1 bg-white/[0.09]" />
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-500">Or continue with</span>
            <span className="h-px flex-1 bg-white/[0.09]" />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleOAuth('github')}
              disabled={busy}
              className="flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/[0.1] bg-white/[0.025] text-[13px] font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {oauthLoading === 'github' ? (
                <LoaderCircle aria-hidden="true" className="h-[17px] w-[17px] animate-spin" />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px] fill-current">
                  <path d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.51-1.3-1.25-1.65-1.25-1.65-1.03-.7.08-.69.08-.69 1.14.08 1.74 1.17 1.74 1.17 1.01 1.74 2.64 1.24 3.28.95.1-.73.4-1.24.71-1.53-2.51-.29-5.15-1.26-5.15-5.6 0-1.24.44-2.25 1.17-3.05-.12-.29-.51-1.45.11-3.02 0 0 .95-.3 3.1 1.16a10.8 10.8 0 0 1 5.64 0c2.15-1.46 3.1-1.16 3.1-1.16.62 1.57.23 2.73.11 3.02.73.8 1.17 1.81 1.17 3.05 0 4.35-2.65 5.3-5.17 5.59.41.36.77 1.04.77 2.1v3.1c0 .3.2.65.78.54A11.25 11.25 0 0 0 12 .75Z" />
                </svg>
              )}
              GitHub
            </button>
            <button
              type="button"
              onClick={() => handleOAuth('google')}
              disabled={busy}
              className="flex h-12 items-center justify-center gap-2.5 rounded-xl border border-white/[0.1] bg-white/[0.025] text-[13px] font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {oauthLoading === 'google' ? (
                <LoaderCircle aria-hidden="true" className="h-[17px] w-[17px] animate-spin" />
              ) : (
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-[17px] w-[17px]">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.65l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.15v2.84A11 11 0 0 0 12 23Z" />
                  <path fill="#FBBC05" d="M5.84 14.11a6.6 6.6 0 0 1 0-4.22V7.05H2.15a11 11 0 0 0 0 9.9l3.69-2.84Z" />
                  <path fill="#EA4335" d="M12 5.36c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1a11 11 0 0 0-9.85 6.05l3.69 2.84c.87-2.6 3.3-4.53 6.16-4.53Z" />
                </svg>
              )}
              Google
            </button>
          </div>

          <p className="mt-8 text-center text-sm text-slate-400">
            New to Goal Tracker?{' '}
            <Link
              to="/auth/signup"
              className="rounded font-semibold text-lime-300 transition hover:text-lime-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime-300"
            >
              Create an account
            </Link>
          </p>
          <p className="mt-8 text-center text-[11px] text-slate-600">
            Your goals are yours. Your progress stays private.
          </p>
          </>
          )}
        </section>
      </div>
    </main>
  );
}
