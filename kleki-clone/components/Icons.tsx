import React from 'react';

export const LayersIcon = ({ className }: { className?: string }) => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={className}>
    <path d="M2 17L12 22L22 17" />
    <path d="M2 12L12 17L22 12" />
    <path d="M12 2L2 7L12 12L22 7L12 2Z" />
  </svg>
);

export const SoftBrushIcon = ({ active }: { active?: boolean }) => (
  <div className={`w-6 h-6 rounded-full border-2 ${active ? 'border-white bg-white' : 'border-neutral-500'} flex items-center justify-center`}>
     <div className="w-3 h-3 rounded-full bg-neutral-500 blur-[2px]" style={{ backgroundColor: active ? '#333' : '#888' }}></div>
  </div>
);

export const HardBrushIcon = ({ active }: { active?: boolean }) => (
   <div className={`w-6 h-6 rounded-full border-2 ${active ? 'border-white bg-white' : 'border-neutral-500'} flex items-center justify-center`}>
     <div className="w-4 h-4 rounded-full bg-neutral-500" style={{ backgroundColor: active ? '#333' : '#888' }}></div>
  </div>
);

export const SquareBrushIcon = ({ active }: { active?: boolean }) => (
  <div className={`w-6 h-6 border-2 ${active ? 'border-white bg-white' : 'border-neutral-500'} flex items-center justify-center`}>
     <div className="w-3 h-3 bg-neutral-500" style={{ backgroundColor: active ? '#333' : '#888' }}></div>
  </div>
);

export const SketchyBrushIcon = ({ active }: { active?: boolean }) => (
   <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={active ? 'white' : '#888'} strokeWidth="2">
     <path d="M4 20C4 20 6 4 12 4C18 4 20 20 20 20" strokeDasharray="2 2" />
   </svg>
);

export const StabilizerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="M22 12h-4l-3 9L9 3l-3 9H2"/>
  </svg>
);