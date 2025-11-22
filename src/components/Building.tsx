import React, { useMemo } from 'react';
import { cn } from '@/lib/utils';

interface BuildingProps {
  height: string;
  width: string;
  isNight: boolean;
  className?: string;
}

const Building: React.FC<BuildingProps> = ({ height, width, isNight, className }) => {
  const windowPattern = useMemo(() => {
    const dayWindowStyle = { 
      backgroundImage: 'linear-gradient(45deg, #4a5568 25%, transparent 25%), linear-gradient(-45deg, #4a5568 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #4a5568 75%), linear-gradient(-45deg, transparent 75%, #4a5568 75%)', 
      backgroundSize: '16px 16px' 
    };

    if (!isNight) {
      return dayWindowStyle;
    }
    
    let litWindows = '';
    // Create a random pattern of lit windows
    for (let i = 0; i < 25; i++) { 
      if (Math.random() > 0.5) {
        const x = Math.random() * 100;
        const y = Math.random() * 100;
        litWindows += `radial-gradient(circle at ${x}% ${y}%, #fef08a 1px, transparent 8px), `;
      }
    }
    
    return { 
        backgroundImage: `${litWindows} linear-gradient(45deg, #2d3748 25%, transparent 25%), linear-gradient(-45deg, #2d3748 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #2d3748 75%), linear-gradient(-45deg, transparent 75%, #2d3748 75%)`,
        backgroundSize: '16px 16px',
    };
  }, [isNight]);

  return (
    <div
      className={cn(
        'relative transition-colors duration-1000',
        isNight ? 'bg-gray-800' : 'bg-gray-600',
        height,
        width,
        className
      )}
    >
      <div className="absolute inset-0 opacity-50" style={windowPattern} />
    </div>
  );
};

export default Building;