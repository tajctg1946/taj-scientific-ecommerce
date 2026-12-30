import React from 'react';

export const ProductCardSkeleton: React.FC = () => (
  <div className="card-surface overflow-hidden p-4 animate-pulse">
    <div className="aspect-[4/3] w-full rounded-md bg-slate-200/70" />
    <div className="mt-4 space-y-2.5">
      <div className="h-3 w-20 rounded bg-slate-200/80" />
      <div className="h-4 w-full rounded bg-slate-200" />
      <div className="h-4 w-3/4 rounded bg-slate-200" />
      <div className="flex items-center justify-between pt-2">
        <div className="h-5 w-24 rounded bg-slate-200" />
        <div className="h-5 w-16 rounded-full bg-slate-200/70" />
      </div>
      <div className="grid grid-cols-2 gap-2 pt-2">
        <div className="h-9 rounded-md bg-slate-200/80" />
        <div className="h-9 rounded-md bg-slate-200" />
      </div>
    </div>
  </div>
);

export const CategoryCardSkeleton: React.FC = () => (
  <div className="card-surface p-5 animate-pulse">
    <div className="h-32 w-full rounded-md bg-slate-200/70" />
    <div className="mt-4 h-4 w-2/3 rounded bg-slate-200" />
    <div className="mt-2 h-3 w-1/2 rounded bg-slate-200/70" />
  </div>
);
