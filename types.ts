
export interface Vector {
  x: number;
  y: number;
}

export interface Platform {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'normal' | 'moving' | 'crumbling' | 'spiky';
  movingOffset?: number;
  variant: number; 
  hasBanner?: boolean;
}

export interface Player {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  isGrounded: boolean;
  facing: 'left' | 'right';
  animFrame: number;
}

export interface GameState {
  score: number;
  highScore: number;
  tier: number;
  isGameOver: boolean;
  isPaused: boolean;
  cameraY: number;
  towerLore: string;
}

export enum TierType {
  STONE = 1,
  IRON = 2,
  CRYSTAL = 3,
  VOID = 4,
  CELESTIAL = 5
}

export const TIER_CONFIGS = {
  [TierType.STONE]: { 
    name: 'Donjon Royal', 
    color: '#a0a0a0', 
    accent: '#4a5568', 
    bgColor: '#3b312b', // Marron chaud type vieux château
    bannerColor: '#c53030' 
  },
  [TierType.IRON]: { 
    name: 'Armurerie Oubliée', 
    color: '#718096', 
    accent: '#2d3748', 
    bgColor: '#1a202c',
    bannerColor: '#2b6cb0'
  },
  [TierType.CRYSTAL]: { 
    name: 'Tour de l\'Alchimiste', 
    color: '#81e6d9', 
    accent: '#319795', 
    bgColor: '#1a365d',
    bannerColor: '#9f7aea'
  },
  [TierType.VOID]: { 
    name: 'Sommet Maudit', 
    color: '#d6bcfa', 
    accent: '#553c9a', 
    bgColor: '#2d3748',
    bannerColor: '#2d3748'
  },
  [TierType.CELESTIAL]: { 
    name: 'Cieux du Royaume', 
    color: '#f6e05e', 
    accent: '#b7791f', 
    bgColor: '#2c5282',
    bannerColor: '#ecc94b'
  },
};
