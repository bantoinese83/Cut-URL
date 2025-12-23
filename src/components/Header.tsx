import Link from 'next/link';
import Logo from '@/components/Logo';

export default function Header() {
  return (
    <nav className="fixed z-50 bg-[#050505]/80 w-full border-white/5 border-b top-0 backdrop-blur-md">
      <div className="flex h-16 max-w-7xl mx-auto px-6 items-center justify-between">
        <Logo />

        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="text-xs font-medium text-neutral-400 hover:text-white transition-colors hidden sm:block"
          >
            Home
          </Link>
          <Link
            href="/auth/login"
            className="text-xs font-medium text-neutral-400 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/dashboard"
            className="relative border-gradient bg-transparent hover:bg-white/10 transition-colors text-xs font-semibold text-white rounded-full px-4 py-1.5"
          >
            Get Started
          </Link>
        </div>
      </div>
    </nav>
  );
}
