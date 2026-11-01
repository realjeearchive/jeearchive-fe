'use client';

import Styles from './LoginForm.module.css';
import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { z } from 'zod';
import { AuthInput } from '../AuthInput/AuthInput';
import { AuthButton } from '../AuthButton/AuthButton';
import { FormError } from '../FormError/FormError';
import Logo from '../../../../public/images/logo.webp';
import { loginSchema } from '@/features/auth/schemas';
import { loginRequest, type LoginResponse } from '@/features/auth/api';
import { useAuthStore } from '@/store';
import { GoogleAuthButton } from '../GoogleAuthButton/GoogleAuthButton';
import { toast } from 'sonner';
import { useSearchParams } from 'next/navigation';
import { MdEmail, MdClose } from 'react-icons/md';

export function LoginForm() {
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showEmailForm, setShowEmailForm] = useState(searchParams.get('method') === 'email');
  const setAccessToken = useAuthStore((s) => s.setAccessToken);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const rawData = {
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      remberMe: formData.get('remember-me') === 'on',
    };

    try {
      // Note: validation result is discarded; loginRequest below sends rawData,
      // not this parsed/validated value - pre-existing, out of scope here.
      loginSchema.parse(rawData);
    } catch (err) {
      if (err instanceof z.ZodError) {
        const fieldErrs: Record<string, string> = {};
        err.issues.forEach((issue) => {
          const field = issue.path[0] as string;
          if (!fieldErrs[field]) fieldErrs[field] = issue.message;
        });
        setFieldErrors(fieldErrs);
        toast.error('Please fix the highlighted fields.');
        setLoading(false);
        return;
      }
      setError('Invalid form data');
      setLoading(false);
      return;
    }

    try {
      console.info("[Auth: LoginForm] Attempting login");
      const data: LoginResponse = await loginRequest(rawData);
      const accessToken = data?.data?.accessToken;
      // An undecryptable (still-encrypted) response has no readable token;
      // fail loudly instead of reporting success and staying on /login.
      if (typeof accessToken !== "string" || !accessToken) {
        throw new Error("Login response could not be read. Please try again.");
      }
      setAccessToken(accessToken);
      
      console.info("[Auth: LoginForm] Login successful");
      toast.success('Logged in successfully.');
      // RedirectIfAuthed will automatically handle fetching the stage and redirecting
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Authentication failed';
      console.error(`[Auth: LoginForm] Login failed:`, err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${Styles.loginFormContainer} relative`}>
      <div className={Styles.loginHeader}>
        {!showEmailForm ? (
          <Image src={Logo} alt="jeearchive-logo" width={60} height={60} className={Styles.logo} priority={true} />
        ) : (
          <button 
            type="button" 
            onClick={() => setShowEmailForm(false)} 
            className="w-[30px] h-[30px] rounded-full border border-[rgba(255,255,255,0.1)] bg-[rgba(255,255,255,0.03)] hover:bg-[rgba(255,255,255,0.08)] flex items-center justify-center text-[var(--text-secondary,theme(colors.gray.400))] hover:text-[var(--text-primary,theme(colors.white))] transition-colors cursor-pointer"
            aria-label="Go back"
          >
            <MdClose size={16} />
          </button>
        )}
        <h2 className={`${Styles.loginHeading} ${!showEmailForm ? 'text-4xl sm:text-[40px]' : 'text-3xl sm:text-[36px]'}`}>{!showEmailForm ? "Let's get started" : "Welcome back"}</h2>
        {!showEmailForm && (
          <p className="text-center text-[var(--auth-text-secondary,theme(colors.gray.400))] text-[15px] sm:text-base leading-snug mt-2 max-w-xs sm:max-w-sm">
            Master your prep - practice chapter-wise PYQs and take mock tests with the real NTA interface.
          </p>
        )}
      </div>

      <FormError message={error} />

      <form onSubmit={handleSubmit} className={Styles.loginForm}>
        {!showEmailForm ? (
          <div className="flex flex-col gap-2 w-full max-w-[320px] mx-auto">
            <GoogleAuthButton />
            <AuthButton type="button" variant="secondary" onClick={() => setShowEmailForm(true)}>
              <div className="flex items-center justify-center gap-2 font-medium">
                <MdEmail size={20} />
                <span>Continue with email</span>
              </div>
            </AuthButton>
          </div>
        ) : (
          <>
            <AuthInput id="email" name="email" type="email" label="Email address" required placeholder="Email" autoComplete="email" error={fieldErrors.email} />
            <AuthInput id="password" name="password" type="password" label="Password" required placeholder="Password" autoComplete="current-password" error={fieldErrors.password} />

            <div className={Styles.formExtras}>
              <div className={Styles.rememberMe}>
                <input id="remember-me" name="remember-me" type="checkbox" defaultChecked className={Styles.checkbox} />
                <label htmlFor="remember-me" className={Styles.checkboxLabel}>Remember me</label>
              </div>
              <Link href="/forgot-password" className={Styles.forgotPassword}>Forgot password?</Link>
            </div>

            <AuthButton type="submit" loading={loading}>
              <div className="font-medium">Sign in</div>
            </AuthButton>

            <p className={Styles.onboardingNavigationText}>
              {"Don't have an account?"}{' '}
              <Link href="/signup?method=email" className={`${Styles.onboardingNavigation} font-medium`}>Sign up</Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}