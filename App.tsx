
import React, { useState, useEffect, useCallback, useRef } from 'react';
import GameCanvas from './components/GameCanvas';
import HUD from './components/HUD';
import { GameState, TIER_CONFIGS, TierType } from './types';
import { getTowerLore } from './services/geminiService';

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('highScore') || '0'),
    tier: TierType.STONE,
    isGameOver: false,
    isPaused: true,
    cameraY: 0,
    towerLore: "Il était une fois, un petit esprit qui voulait toucher les étoiles."
  });

  const [showTitleBanner, setShowTitleBanner] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTitleBanner(false);
    }, 5000);
    return () => clearTimeout(timer);
  }, []);

  const lastTierRef = useRef<number>(TierType.STONE);

  const handleGameOver = useCallback((finalScore: number) => {
    setGameState(prev => {
      const newHighScore = Math.max(prev.highScore, finalScore);
      localStorage.setItem('highScore', newHighScore.toString());
      return { ...prev, highScore: newHighScore, isGameOver: true, isPaused: true };
    });
  }, []);

  const handleScoreUpdate = useCallback((score: number) => {
    const currentTier = Math.min(5, Math.floor(score / 500) + 1) as TierType;
    setGameState(prev => {
        const nextState = { ...prev, score };
        if (currentTier !== prev.tier) nextState.tier = currentTier;
        return nextState;
    });
    if (currentTier !== lastTierRef.current) {
        lastTierRef.current = currentTier;
        fetchLore(currentTier, score);
    }
  }, []);

  const fetchLore = async (tier: TierType, score: number) => {
    const lore = await getTowerLore(TIER_CONFIGS[tier].name, score);
    setGameState(prev => ({ ...prev, towerLore: lore }));
  };

  const startGame = () => {
    setGameState(prev => ({
      ...prev, score: 0, tier: TierType.STONE, isGameOver: false, isPaused: false, cameraY: 0,
      towerLore: "L'aventure commence dans les tréfonds du donjon..."
    }));
    lastTierRef.current = TierType.STONE;
  };

  return (
    <div className="relative w-full h-screen flex items-center justify-center bg-[#1a100a] overflow-hidden font-serif text-white">
      {/* Container "Mobile App Look" */}
      <div className="relative w-full max-w-[600px] h-full md:h-[92vh] md:rounded-[48px] overflow-hidden shadow-[0_0_80px_rgba(0,0,0,0.9)] border-[12px] border-[#3b2a20] bg-[#2c1d15]">
        
        <GameCanvas 
          isPaused={gameState.isPaused} 
          onGameOver={handleGameOver}
          onScoreUpdate={handleScoreUpdate}
          tier={gameState.tier}
        />
        
        <HUD 
          score={gameState.score} 
          highScore={gameState.highScore} 
          tier={gameState.tier} 
          lore={gameState.towerLore}
        />

        {/* Menu Principal Style "Once Upon a Tower" */}
        {(gameState.isPaused || gameState.isGameOver) && (
          <div className="absolute inset-0 bg-[#1a100ad0] backdrop-blur-sm flex flex-col items-center justify-center z-50 p-10 text-center animate-fade-in">
            
            {/* Ruban de titre */}
            <div className={`relative mb-8 transform -rotate-2 transition-all duration-1000 ease-in-out ${showTitleBanner ? 'opacity-100 scale-100' : 'opacity-0 scale-90 pointer-events-none h-0 mb-0 overflow-hidden'}`}>
                <div className="bg-[#c53030] text-[#f6e05e] px-16 py-4 rounded-sm border-y-4 border-[#f6e05e] shadow-2xl">
                    <h1 className="text-5xl font-black tracking-tighter drop-shadow-[2px_2px_0px_rgba(0,0,0,0.5)]">
                        HORS DE LA TOUR
                    </h1>
                </div>
                {/* Pointes du ruban */}
                <div className="absolute -left-6 top-2 w-8 h-full bg-[#9b2c2c] -z-10 transform -skew-y-12"></div>
                <div className="absolute -right-6 top-2 w-8 h-full bg-[#9b2c2c] -z-10 transform skew-y-12"></div>
            </div>

            {gameState.isGameOver ? (
              <div className="mb-10 animate-bounce-in bg-[#3b2a20] p-6 rounded-3xl border-4 border-[#5c4436] shadow-inner">
                <p className="text-amber-200 text-xs uppercase tracking-[0.2em] font-bold mb-2">Votre épopée s'arrête ici</p>
                <div className="text-6xl font-black text-white">{gameState.score}<span className="text-xl text-amber-500 font-light ml-1">m</span></div>
                <div className="mt-4 text-amber-200/60 italic text-sm">"Le destin a ses limites, mais pas votre courage."</div>
              </div>
            ) : (
                <div className="mb-10 max-w-xs text-amber-100/90 italic text-lg leading-relaxed bg-[#3b2a20]/50 p-6 rounded-2xl border-2 border-amber-900/30">
                    "Une princesse n'attend pas d'être sauvée. Un esprit n'attend pas d'être libéré. Grimpez !"
                </div>
            )}

            <button 
              onClick={startGame}
              className="group relative bg-[#f6e05e] text-[#5c4436] px-14 py-6 rounded-2xl font-black text-xl tracking-wider hover:bg-[#faf089] transition-all hover:scale-105 active:scale-95 shadow-[0_8px_0px_#b7791f] active:shadow-none active:translate-y-[4px] border-4 border-[#b7791f]"
            >
              <div className="flex items-center gap-4">
                  <i className={`fas ${gameState.isGameOver ? 'fa-redo-alt' : 'fa-shield-alt'}`}></i>
                  <span>{gameState.isGameOver ? 'RECOMMENCER' : 'LANCER L\'ASSAUT'}</span>
              </div>
            </button>

            <div className="mt-16 text-amber-100/30 text-[10px] uppercase tracking-[0.3em] font-bold">
               Contrôles : Flèches ou ZQSD
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default App;
