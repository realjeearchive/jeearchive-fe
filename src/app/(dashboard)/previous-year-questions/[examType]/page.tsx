// src/app/(dashboard)/previous-year-questions/[examType]/page.tsx
import { permanentRedirect } from 'next/navigation';


export default function JeeMainsRedirect() {
  // Permanently redirect users away from this middleman page back to the root tabbed UI
  permanentRedirect('/previous-year-questions');
}