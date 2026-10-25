// app/(auth)/layout.tsx

import './layout.css';
import dynamic from 'next/dynamic';
import AuthFormContainer from './AuthFormContainer';
import { RedirectIfAuthed } from '@/components/auth/RedirectIfAuthed';
import { GoogleAuthProviderWrapper } from '@/app/providers/GoogleAuthProviderWrapper';

// Lazy load the carousel to improve LCP & INP
const OnboardingCarousel = dynamic(
  () => import('@/components/layout/LoginCarausel').then((mod) => mod.OnboardingCarousel)
);

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="onboarding">
      <RedirectIfAuthed />
      <div className="carousel-wrapper" aria-hidden="true">
        <OnboardingCarousel />
      </div>

      <GoogleAuthProviderWrapper>
        <AuthFormContainer>
          {children}
        </AuthFormContainer>
      </GoogleAuthProviderWrapper>
    </div>
  );
}