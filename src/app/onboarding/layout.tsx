import { ProtectedGate } from "@/components/auth/ProtectedGate";

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedGate allowIncompleteOnboarding>{children}</ProtectedGate>;
}
