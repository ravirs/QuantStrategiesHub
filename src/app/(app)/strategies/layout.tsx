import type { ReactNode } from 'react';

// This layout applies to all pages under /strategies/*
export default function StrategiesLayout({ children }: { children: ReactNode }) {
  return (
    <div className="container mx-auto py-8 px-4 md:px-6 lg:px-8">
      {/* You could add a common sidebar for strategies here if needed */}
      {/* Or common breadcrumbs, etc. */}
      {children}
    </div>
  );
}
