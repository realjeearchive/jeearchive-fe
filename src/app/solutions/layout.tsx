import { ProtectedGate } from "@/components/auth/ProtectedGate";

export default function SolutionsLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedGate>{children}</ProtectedGate>;
}
