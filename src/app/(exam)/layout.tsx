import { ProtectedGate } from "@/components/auth/ProtectedGate";

export default function ExamLayout({ children }: { children: React.ReactNode }) {
  return <ProtectedGate>{children}</ProtectedGate>;
}
