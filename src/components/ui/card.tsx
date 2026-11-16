import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div
      className={`relative bg-[#171513] border border-[#2B2724] rounded-[2px] text-[#F4EFE6] ${className}`}
    >
      {/* Swiss Corner Registration Ticks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[5px] -left-[3px] text-[10px] leading-none font-mono text-[#5E5850] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-[5px] -right-[3px] text-[10px] leading-none font-mono text-[#5E5850] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -left-[3px] text-[10px] leading-none font-mono text-[#5E5850] select-none"
      >
        +
      </span>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[5px] -right-[3px] text-[10px] leading-none font-mono text-[#5E5850] select-none"
      >
        +
      </span>
      {children}
    </div>
  );
};

export default Card;
