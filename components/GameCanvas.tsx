
import React, { useRef, useEffect, useCallback } from 'react';
import { 
  GAME_WIDTH, GAME_HEIGHT, GRAVITY, JUMP_FORCE, MOVE_SPEED, 
  PLATFORM_GAP, PLATFORM_HEIGHT, CAMERA_LERP, RISING_VOID_SPEED 
} from '../constants';
import { Platform, Player, TierType, TIER_CONFIGS } from '../types';

interface GameCanvasProps {
  isPaused: boolean;
  tier: TierType;
  onGameOver: (score: number) => void;
  onScoreUpdate: (score: number) => void;
}

const GameCanvas: React.FC<GameCanvasProps> = ({ isPaused, tier, onGameOver, onScoreUpdate }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const requestRef = useRef<number>();
  const playerRef = useRef<Player>({
    x: GAME_WIDTH / 2 - 18,
    y: GAME_HEIGHT - 120,
    vx: 0,
    vy: 0,
    width: 36,
    height: 42,
    isGrounded: false,
    facing: 'right',
    animFrame: 0
  });
  const platformsRef = useRef<Platform[]>([]);
  const cameraYRef = useRef<number>(0);
  const scoreRef = useRef<number>(0);
  const voidYRef = useRef<number>(GAME_HEIGHT + 200);
  const keysRef = useRef<{ [key: string]: boolean }>({});

  const initGame = useCallback(() => {
    playerRef.current = {
      x: GAME_WIDTH / 2 - 18,
      y: GAME_HEIGHT - 120,
      vx: 0, vy: 0, width: 36, height: 42, isGrounded: false, facing: 'right', animFrame: 0
    };
    
    const initialPlatforms: Platform[] = [];
    for (let i = 0; i < 12; i++) {
      initialPlatforms.push({
        id: Math.random().toString(36).substr(2, 9),
        x: i === 0 ? GAME_WIDTH / 2 - 75 : Math.random() * (GAME_WIDTH - 150),
        y: GAME_HEIGHT - (i * PLATFORM_GAP),
        width: 160,
        height: 35,
        type: i === 0 ? 'normal' : (Math.random() > 0.85 ? 'moving' : 'normal'),
        movingOffset: Math.random() * 100,
        variant: Math.floor(Math.random() * 3),
        hasBanner: Math.random() > 0.7
      });
    }
    platformsRef.current = initialPlatforms;
    cameraYRef.current = 0;
    scoreRef.current = 0;
    voidYRef.current = GAME_HEIGHT + 450;
  }, []);

  useEffect(() => {
    if (!isPaused) initGame();
  }, [isPaused, initGame]);

  const update = useCallback(() => {
    if (isPaused) return;
    const player = playerRef.current;
    const keys = keysRef.current;

    player.animFrame += 0.1;

    if (keys['ArrowLeft'] || keys['a']) {
      player.vx = -MOVE_SPEED; player.facing = 'left';
    } else if (keys['ArrowRight'] || keys['d']) {
      player.vx = MOVE_SPEED; player.facing = 'right';
    } else {
      player.vx *= 0.82;
    }

    player.vy += GRAVITY;
    player.x += player.vx;
    player.y += player.vy;

    if (player.x + player.width < 0) player.x = GAME_WIDTH;
    if (player.x > GAME_WIDTH) player.x = -player.width;

    player.isGrounded = false;
    platformsRef.current.forEach(p => {
      if (p.type === 'moving' && p.movingOffset !== undefined) {
        p.movingOffset += 0.012;
        p.x = (GAME_WIDTH / 2 - p.width / 2) + Math.sin(p.movingOffset) * 170;
      }
      if (player.vy > 0 && player.x + player.width > p.x + 10 && player.x < p.x + p.width - 10 &&
          player.y + player.height > p.y && player.y + player.height < p.y + p.height + player.vy) {
        player.y = p.y - player.height;
        player.vy = JUMP_FORCE;
        player.isGrounded = true;
      }
    });

    const targetCameraY = -player.y + GAME_HEIGHT * 0.7;
    if (targetCameraY > cameraYRef.current) {
      cameraYRef.current += (targetCameraY - cameraYRef.current) * CAMERA_LERP;
    }

    const currentScore = Math.floor(cameraYRef.current / 10);
    if (currentScore > scoreRef.current) {
      scoreRef.current = currentScore;
      onScoreUpdate(currentScore);
    }

    voidYRef.current -= RISING_VOID_SPEED + (scoreRef.current / 1500);

    const topPlatformY = platformsRef.current[platformsRef.current.length - 1].y;
    if (topPlatformY > -cameraYRef.current - 250) {
      platformsRef.current.push({
        id: Math.random().toString(36).substr(2, 9),
        x: Math.random() * (GAME_WIDTH - 150),
        y: topPlatformY - PLATFORM_GAP,
        width: Math.max(90, 160 - (scoreRef.current / 100)),
        height: 35,
        type: Math.random() > 0.8 ? 'moving' : 'normal',
        movingOffset: Math.random() * 100,
        variant: Math.floor(Math.random() * 3),
        hasBanner: Math.random() > 0.7
      });
    }
    if (platformsRef.current.length > 25) platformsRef.current.shift();
    if (player.y + cameraYRef.current > GAME_HEIGHT + 300 || player.y > voidYRef.current) {
      onGameOver(scoreRef.current);
    }
  }, [isPaused, onGameOver, onScoreUpdate]);

  const drawPlayer = (ctx: CanvasRenderingContext2D, p: Player) => {
    ctx.save();
    ctx.translate(p.x + p.width / 2, p.y + p.height / 2);
    
    const bounce = Math.sin(p.animFrame) * 2;
    const stretch = Math.min(0.15, Math.abs(p.vy) * 0.015);
    ctx.scale(p.vy < 0 ? 1 - stretch : 1 + stretch, p.vy < 0 ? 1 + stretch : 1 - stretch);

    // Cape qui bouge
    ctx.fillStyle = '#c53030';
    ctx.beginPath();
    const capeWiggle = Math.sin(p.animFrame * 2) * 5;
    const capeDir = p.facing === 'right' ? -1 : 1;
    ctx.moveTo(capeDir * 5, 0);
    ctx.quadraticCurveTo(capeDir * 25, 10 + capeWiggle, capeDir * 20, 35 + capeWiggle);
    ctx.lineTo(0, 30);
    ctx.fill();

    // Armure (Petit corps rond)
    ctx.fillStyle = '#e2e8f0';
    ctx.strokeStyle = '#2d3748';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-p.width/2, -p.height/2 + bounce, p.width, p.height - 5, 12);
    ctx.fill();
    ctx.stroke();

    // Casque (Fente pour les yeux)
    ctx.fillStyle = '#4a5568';
    ctx.fillRect(-p.width/2 + 5, -p.height/2 + 10 + bounce, p.width - 10, 10);
    
    // Yeux brillants dans la fente
    ctx.fillStyle = '#fff';
    const eyeX = p.facing === 'right' ? 8 : -8;
    ctx.beginPath();
    ctx.arc(eyeX - 3, -p.height/2 + 15 + bounce, 2, 0, Math.PI * 2);
    ctx.arc(eyeX + 3, -p.height/2 + 15 + bounce, 2, 0, Math.PI * 2);
    ctx.fill();

    // Petit bouclier sur le côté
    ctx.fillStyle = '#cbd5e0';
    const shieldX = p.facing === 'right' ? -22 : 10;
    ctx.beginPath();
    ctx.roundRect(shieldX, -5 + bounce, 12, 18, 4);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  };

  const drawPlatform = (ctx: CanvasRenderingContext2D, p: Platform, config: any) => {
    // Style Once Upon a Tower : Pierres massives et dessinées
    ctx.save();
    ctx.lineJoin = 'round';
    
    // Ombre sous la plateforme
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.roundRect(p.x + 5, p.y + 8, p.width, p.height, 10);
    ctx.fill();

    // Bannières décoratives qui pendent
    if (p.hasBanner) {
        ctx.fillStyle = config.bannerColor;
        ctx.strokeStyle = '#1a202c';
        ctx.lineWidth = 2;
        ctx.beginPath();
        const bW = 25;
        const bH = 50 + Math.sin(Date.now() * 0.002 + p.x) * 5;
        ctx.rect(p.x + 20, p.y + p.height - 2, bW, bH);
        ctx.fill();
        ctx.stroke();
        // Bas de la bannière en pointe
        ctx.beginPath();
        ctx.moveTo(p.x + 20, p.y + p.height + bH - 2);
        ctx.lineTo(p.x + 20 + bW/2, p.y + p.height + bH + 10);
        ctx.lineTo(p.x + 20 + bW, p.y + p.height + bH - 2);
        ctx.fill();
        ctx.stroke();
    }

    // Corps Pierre
    ctx.fillStyle = config.color;
    ctx.strokeStyle = '#1a202c'; // Contour noir épais type BD
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.roundRect(p.x, p.y, p.width, p.height, 8);
    ctx.fill();
    ctx.stroke();

    // Détails de pierres internes
    ctx.strokeStyle = 'rgba(0,0,0,0.2)';
    ctx.lineWidth = 2;
    const brickW = p.width / 3;
    ctx.strokeRect(p.x + 2, p.y + 2, brickW, p.height - 4);
    ctx.strokeRect(p.x + brickW + 2, p.y + 2, brickW, p.height - 4);

    if (p.type === 'moving') {
        ctx.strokeStyle = '#ecc94b';
        ctx.lineWidth = 3;
        ctx.strokeRect(p.x - 2, p.y - 2, p.width + 4, p.height + 4);
    }
    ctx.restore();
  };

  const drawBackground = (ctx: CanvasRenderingContext2D, config: any) => {
    ctx.fillStyle = config.bgColor;
    ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // Murs de la tour stylisés
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 2;
    const parallaxY = (cameraYRef.current * 0.3) % 120;
    for (let y = -120; y < GAME_HEIGHT + 120; y += 120) {
      ctx.beginPath();
      ctx.moveTo(0, y + parallaxY);
      ctx.lineTo(GAME_WIDTH, y + parallaxY);
      ctx.stroke();
      
      // Torches sur les murs
      if (y % 360 === 0) {
          const torchX = 40;
          const torchY = y + parallaxY + 40;
          // Support
          ctx.fillStyle = '#4a5568';
          ctx.fillRect(torchX - 2, torchY, 4, 15);
          // Flamme animée
          const flicker = Math.random() * 5;
          ctx.fillStyle = '#f6ad55';
          ctx.beginPath();
          ctx.arc(torchX, torchY - 5, 6 + flicker/2, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ed8936';
          ctx.beginPath();
          ctx.arc(torchX, torchY - 3, 4 + flicker/3, 0, Math.PI * 2);
          ctx.fill();
      }
    }
  };

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const config = TIER_CONFIGS[tier];

    drawBackground(ctx, config);

    ctx.save();
    ctx.translate(0, cameraYRef.current);
    platformsRef.current.forEach(p => drawPlatform(ctx, p, config));
    drawPlayer(ctx, playerRef.current);

    // Brume magique montante (Shadow & Smoke style)
    const voidGradient = ctx.createLinearGradient(0, voidYRef.current, 0, voidYRef.current + 500);
    voidGradient.addColorStop(0, 'rgba(45, 27, 105, 0)');
    voidGradient.addColorStop(0.15, 'rgba(26, 15, 60, 0.9)');
    voidGradient.addColorStop(1, '#000');
    ctx.fillStyle = voidGradient;
    ctx.fillRect(0, voidYRef.current - 100, GAME_WIDTH, 800);
    
    // Particules de fumée
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    for(let i=0; i<10; i++) {
        const px = Math.sin(Date.now()*0.001 + i) * GAME_WIDTH/2 + GAME_WIDTH/2;
        ctx.beginPath();
        ctx.arc(px, voidYRef.current + Math.cos(i)*20, 30, 0, Math.PI*2);
        ctx.fill();
    }

    ctx.restore();
  }, [tier]);

  const loop = useCallback(() => {
    update(); draw();
    requestRef.current = requestAnimationFrame(loop);
  }, [update, draw]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => keysRef.current[e.key] = true;
    const handleKeyUp = (e: KeyboardEvent) => keysRef.current[e.key] = false;
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    requestRef.current = requestAnimationFrame(loop);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [loop]);

  return <canvas ref={canvasRef} width={GAME_WIDTH} height={GAME_HEIGHT} className="w-full h-full" />;
};

export default GameCanvas;
