import type { ReactNode } from 'react';
import Link from 'next/link';
import { TrendingUp } from 'lucide-react';

interface AuthLayoutProps {
  children: ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-secondary p-4">
        <div className="mb-8 flex items-center space-x-2 text-primary">
             <TrendingUp className="h-8 w-8 text-accent" />
             <span className="text-2xl font-bold">QuantStrategies Hub</span>
        </div>
      <div className="w-full max-w-md">
        {children}
      </div>
       <p className="mt-8 text-center text-sm text-muted-foreground">
            <Link href="/" className="underline hover:text-primary">
                 ← Back to Home
            </Link>
        </p>
    </div>
  );
}
