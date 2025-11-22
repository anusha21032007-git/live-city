import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import Building from './Building';
import Car from './Car';
import { Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';

const CitySkyline = () => {
  const [isNight, setIsNight] = useState(false);

  return (
    <div
      className={cn(
        'relative w-full h-screen overflow-hidden flex flex-col justify-end transition-colors duration-1000',
        isNight ? 'bg-gray-900' : 'bg-sky-400'
      )}
    >
      {/* Sky */}
      <div className={cn(
        'absolute top-0 left-0 w-full h-full transition-colors duration-1000',
        isNight ? 'bg-gradient-to-b from-gray-900 to-gray-700' : 'bg-gradient-to-b from-sky-400 to-sky-600'
      )}>
      </div>

      {/* Sun/Moon */}
      <div
        className={cn(
          'absolute top-10 transition-all duration-1000 z-0',
          isNight ? 'right-10 opacity-90' : 'left-10 opacity-100'
        )}
      >
        {isNight ? (
          <Moon className="w-16 h-16 text-gray-300 fill-current" />
        ) : (
          <Sun className="w-16 h-16 text-yellow-400 fill-current" />
        )}
      </div>

      {/* Buildings */}
      <div className="relative z-10 flex items-end justify-center gap-2 px-4">
        <Building height="h-64" width="w-24" isNight={isNight} />
        <Building height="h-80" width="w-32" isNight={isNight} />
        <Building height="h-56" width="w-20" isNight={isNight} />
        <Building height="h-96" width="w-40" isNight={isNight} />
        <Building height="h-72" width="w-28" isNight={isNight} />
        <Building height="h-60" width="w-24" isNight={isNight} />
      </div>

      {/* Street */}
      <div className="relative w-full h-16 bg-gray-700 z-20">
         {/* Road markings */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full flex justify-around">
            {[...Array(20)].map((_, i) => (
            <div key={i} className="w-8 h-1 bg-yellow-500/50" />
            ))}
        </div>
        <Car isNight={isNight} animationClass="animate-drive-1" colorClass="bg-red-500" />
        <Car isNight={isNight} animationClass="animate-drive-2" colorClass="bg-blue-500" />
      </div>


      <div className="absolute top-5 right-5 z-30">
        <Button onClick={() => setIsNight(!isNight)} variant="outline" className="bg-white/20 backdrop-blur-sm border-white/50 text-white hover:bg-white/30 hover:text-white">
          Toggle {isNight ? 'Day' : 'Night'}
        </Button>
      </div>
    </div>
  );
};

export default CitySkyline;