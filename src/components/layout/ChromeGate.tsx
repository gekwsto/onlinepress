'use client';

import { usePathname } from 'next/navigation';

/**
 * Hides the public site chrome (header/footer) on /admin routes, which render
 * their own AdminNav shell and would otherwise get the public header/footer
 * from the root layout stacked on top of it.
 */
export default function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname?.startsWith('/admin')) return null;
  return <>{children}</>;
}
