import React from 'react';

interface TooltipProps {
  text: string;
  children: React.ReactNode;
}

const Tooltip: React.FC<TooltipProps> = ({ text, children }) => {
  return (
    <div className="relative inline-flex items-center group">
      {children}
      <div className="pointer-events-none absolute bottom-full left-0 mb-2 w-64 bg-[#090807] border border-[#2B2724] text-[#F4EFE6] text-[11px] font-mono leading-snug rounded-[2px] py-2 px-2.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50 shadow-xl">
        {text}
      </div>
    </div>
  );
};

export default Tooltip;
