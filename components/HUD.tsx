
import React, { useState, useEffect } from 'react';
import { TierType, TIER_CONFIGS } from '../types';

interface HUDProps {
  score: number;
  highScore: number;
  tier: TierType;
  lore: string;
}

const HUD: React.FC<HUDProps> = ({ score, highScore, tier, lore }) => {
  const currentTier = TIER_CONFIGS[tier];
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, [lore]);

  return (
    <div className="absolute inset-0 pointer-events-none p-6 flex flex-col justify-between z-40">
      {/* Top Section */}
      <div className="flex justify-between items-start">
        {/* Score Board */}
        <div className="relative group">
            <div className="bg-[#f3e5ab] p-4 rounded-xl border-4 border-[#b7791f] shadow-2xl transform -rotate-1">
                <p className="text-[10px] text-[#5c4436] uppercase tracking-widest font-black mb-1">Hauteur</p>
                <div className="flex items-baseline gap-1">
                    <p className="text-4xl font-black text-[#2c1d15] tabular-nums leading-none">{score}</p>
                    <span className="text-sm text-[#5c4436] font-bold">m</span>
                </div>
                <div className="mt-2 flex items-center gap-2 border-t-2 border-[#b7791f]/30 pt-2">
                    <div className="w-2 h-2 rounded-full" style={{ backgroundColor: currentTier.color }}></div>
                    <span className="text-[9px] text-[#5c4436] uppercase font-black">{currentTier.name}</span>
                </div>
            </div>
        </div>

        {/* High Score Board */}
        <div className="bg-[#3b2a20]/80 backdrop-blur-sm p-3 rounded-xl border-2 border-[#f6e05e]/30 text-right">
          <p className="text-[8px] text-[#f6e05e]/50 uppercase tracking-widest font-bold">Record Royal</p>
          <p className="text-xl font-black text-[#f6e05e] tabular-nums">{highScore}m</p>
        </div>
      </div>

      {/* Bottom Section: Lore Message on Scroll */}
      <div className={`flex flex-col items-center w-full mb-4 transition-all duration-700 ease-in-out ${isVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-10 scale-95'}`}>
        <div className="relative w-full max-w-sm">
            {/* Scroll Ends */}
            <div className="absolute -left-2 top-0 bottom-0 w-4 bg-[#d4c59a] border-2 border-[#8a7a50] rounded-full z-10"></div>
            <div className="absolute -right-2 top-0 bottom-0 w-4 bg-[#d4c59a] border-2 border-[#8a7a50] rounded-full z-10"></div>
            
            <div className="bg-[#f3e5ab] p-4 mx-2 border-y-2 border-[#8a7a50] shadow-xl text-center">
                <p className="text-xs font-bold text-[#5c4436] italic animate-fade-in px-4">
                    "{lore}"
                </p>
            </div>
        </div>
      </div>
    </div>
  );
};

export default HUD;
