import React from 'react';
import { cn } from '@/lib/utils';

interface CarProps {
  isNight: boolean;
  animationClass: string;
  colorClass: string;
}

const Car: React.FC<CarProps> = ({ isNight, animationClass, colorClass }) => {
  return (
    <div className={cn("absolute bottom-4", animationClass)}>
      <div className={cn("w-16 h-8 rounded-t-lg relative flex items-center px-1", colorClass)}>
        <div className="w-full h-4 bg-black/50 rounded-t-md" />
        {isNight && (
          <div className="absolute right-[-4px] top-1/2 -translate-y-1/2 w-2 h-2 bg-yellow-200 rounded-full shadow-[0_0_10px_4px_rgba(254,240,138,0.7)]" />
        )}
      </div>
      <div className="flex justify-between px-2 -mt-1">
        <div className="w-4 h-4 bg-gray-800 rounded-full border-2 border-gray-600" />
        <div className="w-4 h-4 bg-gray-800 rounded-full border-2 border-gray-600" />
      </div>
    </div>
  );
};

export default Car;