'use client';

import { usePathname } from 'next/navigation';

// Keeps the public site's navbar, chat button, smooth scrolling and tracking
// scripts off the admin pages and the private client links.
export default function PublicOnly({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPrivate = ['/admin', '/p'].some((root) => pathname === root || pathname.startsWith(`${root}/`));
  return isPrivate ? null : <>{children}</>;
}
