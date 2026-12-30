import React from 'react';

interface BrandLogoProps {
  className?: string;
  heightClass?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  heightClass = 'h-10 sm:h-11',
}) => {
  return (
    <picture className={`inline-flex items-center ${className}`}>
      <source srcSet="/taj-logo.webp" type="image/webp" />
      <img
        src="/taj-logo.jpg"
        alt="Taj Scientific & Surgical Pvt. Ltd."
        className={`${heightClass} w-auto max-w-none object-contain select-none`}
        draggable={false}
      />
    </picture>
  );
};
