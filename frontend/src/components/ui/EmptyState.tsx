import React from 'react';
import { PackageSearch } from 'lucide-react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => {
  return (
    <div className="card-surface flex flex-col items-center justify-center px-6 py-14 text-center">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-brand-primary-tint text-brand-primary">
        {icon || <PackageSearch className="h-6 w-6" />}
      </div>
      <h3 className="font-heading text-lg font-semibold text-brand-charcoal">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-relaxed text-brand-slate">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
