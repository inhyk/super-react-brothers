import React, { useState, useCallback, useEffect } from 'react';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useGameLoop } from './hooks/useGameLoop';
import { TILE_SIZE, VIEWPORT_WIDTH, VIEWPORT_HEIGHT, GRAVITY, PLAYER_JUMP_STRENGTH, PLAYER_SPEED, TERMINAL_VELOCITY, ENEMY_SPEED, PLAYER_GROUND_POUND_SPEED, LEVEL_WIDTH, LEVEL_HEIGHT, MUSHROOM_SPEED, VIEWPORT_HEIGHT_TILES, PLAYER_SMALL_SIZE, PLAYER_BIG_SIZE } from './constants';
import type { PlayerState, BlockState, EnemyState, GameState, Vector2D, CoinState, MushroomState, PowerUpState } from './types';
import { BlockType } from './types';

// Helper function to generate initial level layout
const generateLevel = (): { blocks: BlockState[], enemies: EnemyState[] } => {
  const blocks: BlockState[] = [];
  const enemies: EnemyState[] = [];
  
  const p1 = [
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "      B   B               ",
    "     B     B              ",
    "      ??B??               ",
    "                          ",
    "         E                ",
    "        BBBB              ",
    "  P     BBBBBBBB          ",
    "                          ",
    "              B??B        ",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD",
  ];
  const p2 = [
    "                          ",
    "                          ",
    "                          ",
    "      ??                  ",
    "                          ",
    "                          ",
    "   BBBBBBBB               ",
    "                          ",
    "        E                 ",
    "                          ",
    "                          ",
    "                          ",
    "    B?B       B?B         ",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD",
  ];
  const p3 = [
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "        B?B               ",
    "                          ",
    "                          ",
    "                          ",
    "  BBBB       BBBB         ",
    "      B       B           ",
    "      B   E   B           ",
    "      BBBBBBBBB           ",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD",
  ];
  const p4 = [
    "                          ",
    "                          ",
    "                          ",
    "   B B B B B B            ",
    "                          ",
    "                          ",
    "                          ",
    "           E      E       ",
    "      BBBBBBBBBBBBBB      ",
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "GGGGGGGGGG        GGGGGGGGGG",
    "DDDDDDDDDD        DDDDDDDDDD",
  ];
  const p5 = [
    "                          ",
    "                          ",
    " B                        ",
    " B?B                      ",
    " B                        ",
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "             E E E        ",
    "        BBBBBBBBBBBB      ",
    "                          ",
    "                          ",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD",
  ];
  const p6 = [
    "                          ",
    "          B               ",
    "         B?B              ",
    "        B???B             ",
    "       B?????B            ",
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "                          ",
    "      E             E     ",
    "  BBBBBB         BBBBBB   ",
    "                          ",
    "GGGGGGGGGGGGGGGGGGGGGGGGGG",
    "DDDDDDDDDDDDDDDDDDDDDDDDDD",
  ];
  const parts = [p1, p2, p3, p4, p5, p6, p2, p3];
  const levelLayout: string[] = [];

  for (let y = 0; y < p1.length; y++) {
      levelLayout.push(parts.map(p => p[y]).join(''));
  }

  // Remove duplicate player start positions
  levelLayout[10] = levelLayout[10].substring(0, 2) + ' ' + levelLayout[10].substring(3);


  levelLayout.forEach((row, y) => {
    row.split('').forEach((char, x) => {
      const pos = { x: x * TILE_SIZE, y: y * TILE_SIZE };
      if (char === 'G') {
        blocks.push({ id: `g-${x}-${y}`, type: BlockType.GROUND, position: pos, size: { width: TILE_SIZE, height: TILE_SIZE } });
      } else if (char === 'D') {
          blocks.push({ id: `d-${x}-${y}`, type: BlockType.BRICK, position: pos, size: { width: TILE_SIZE, height: TILE_SIZE } });
      } else if (char === 'B') {
        blocks.push({ id: `b-${x}-${y}`, type: BlockType.BRICK, position: pos, size: { width: TILE_SIZE, height: TILE_SIZE } });
      } else if (char === '?') {
        blocks.push({ id: `q-${x}-${y}`, type: BlockType.QUESTION, position: pos, size: { width: TILE_SIZE, height: TILE_SIZE } });
      } else if (char === 'E') {
        enemies.push({ id: `e-${x}-${y}`, position: pos, velocity: { x: ENEMY_SPEED, y: 0 }, size: { width: TILE_SIZE, height: TILE_SIZE } });
      }
    });
  });

  return { blocks, enemies };
};


// --- Child Components defined outside the main component ---

interface PlayerProps { player: PlayerState; }
const Player: React.FC<PlayerProps> = ({ player }) => (
  <div
    className="absolute"
    style={{
      left: player.position.x,
      top: player.position.y,
      width: player.size.width,
      height: player.size.height,
      transform: `
        ${player.facing === 'left' ? 'scaleX(-1)' : 'scaleX(1)'} 
        ${player.isGroundPounding ? 'scaleY(0.8) translateY(15%)' : ''}
      `,
      transition: 'transform 75ms ease-out, height 150ms ease-in-out',
    }}
  >
    {/* Hat */}
    <div className="absolute w-full h-1/2 bg-red-600 rounded-t-md"></div>
    {/* Hat brim (front indicator) */}
    <div
      className="absolute bg-red-700"
      style={{
        top: '38%',
        right: '-8%',
        width: '22%',
        height: '8%',
        borderTopRightRadius: '4px',
        borderBottomRightRadius: '4px',
      }}
    />
    {/* Face */}
    <div className="absolute top-1/2 w-full h-1/2 bg-yellow-300"></div>
    {/* Eye (front side) */}
    <div
      className="absolute bg-black"
      style={{
        top: '58%',
        right: '14%',
        width: '10%',
        height: '12%',
        borderRadius: '50%'
      }}
    />
    {/* Overalls */}
    <div className="absolute top-3/4 w-full h-1/4 bg-blue-600"></div>
  </div>
);

interface BlockProps { block: BlockState; }
const Block: React.FC<BlockProps> = ({ block }) => {
  const getBlockClass = () => {
    switch (block.type) {
      case BlockType.GROUND: return 'bg-green-700';
      case BlockType.BRICK: return 'bg-orange-800 border-2 border-black/20';
      case BlockType.QUESTION: return 'bg-yellow-500 flex items-center justify-center text-2xl font-bold text-white';
      case BlockType.QUESTION_USED: return 'bg-gray-600';
      default: return 'bg-pink-500';
    }
  };
  return (
    <div
      className={`absolute ${getBlockClass()}`}
      style={{
        left: block.position.x,
        top: block.position.y,
        width: block.size.width,
        height: block.size.height,
      }}
    >
      {block.type === BlockType.QUESTION && '?'}
    </div>
  );
};

interface EnemyProps { enemy: EnemyState; }
const Enemy: React.FC<EnemyProps> = ({ enemy }) => (
    <div
    className="absolute bg-amber-900 rounded-t-lg"
    style={{
        left: enemy.position.x,
        top: enemy.position.y,
        width: enemy.size.width,
        height: enemy.size.height,
    }}
    >
        <div className="absolute top-1/4 w-full h-1/2 flex justify-around items-center">
            <div className="w-1/4 h-1/2 bg-white rounded-full border-2 border-black">
                <div className="w-1/2 h-full bg-black rounded-full"></div>
            </div>
            <div className="w-1/4 h-1/2 bg-white rounded-full border-2 border-black">
                <div className="w-1/2 h-full bg-black rounded-full"></div>
            </div>
        </div>
    </div>
);

interface MushroomProps { mushroom: MushroomState; }
const Mushroom: React.FC<MushroomProps> = ({ mushroom }) => (
    <div
        className="absolute"
        style={{
            left: mushroom.position.x,
            top: mushroom.position.y,
            width: mushroom.size.width,
            height: mushroom.size.height,
        }}
    >
        <div className="absolute w-full h-2/3 bg-red-500 rounded-t-full top-0 border-2 border-black/20">
             <div className="absolute top-1/4 left-1/4 w-1/4 h-1/4 bg-white rounded-full"></div>
            <div className="absolute top-1/3 right-1/4 w-1/4 h-1/4 bg-white rounded-full"></div>
        </div>
        <div className="absolute w-full h-1/2 bg-yellow-100 bottom-0"></div>
         <div className="absolute bottom-[15%] w-full flex justify-around items-end">
           <div className="w-1/6 h-1/4 bg-black rounded-full"></div>
           <div className="w-1/6 h-1/4 bg-black rounded-full"></div>
        </div>
    </div>
);


interface CoinProps { coin: CoinState; }
const Coin: React.FC<CoinProps> = ({ coin }) => (
    <div
        className="absolute bg-yellow-400 rounded-full border-2 border-yellow-600 flex items-center justify-center font-bold text-yellow-800 coin-animation"
        style={{
            left: coin.position.x + TILE_SIZE / 4,
            top: coin.position.y,
            width: TILE_SIZE / 2,
            height: TILE_SIZE / 2,
        }}
    >
        $
    </div>
);

const UI: React.FC<{ gameState: GameState; score: number; startGame: () => void; }> = ({ gameState, score, startGame }) => {
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
        if (gameState === 'START' || gameState === 'GAME_OVER') {
            startGame();
        }
    };
    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, startGame]);
  
  if (gameState === 'PLAYING') {
    return (
        <div className="absolute top-4 right-4 text-white text-3xl font-bold" style={{ textShadow: '2px 2px 4px #000000' }}>
            점수: {score}
        </div>
    );
  }

  const isStart = gameState === 'START';
  return (
    <div className="absolute inset-0 bg-black/50 flex flex-col justify-center items-center text-white font-bold">
        <h1 className="text-6xl mb-4" style={{ textShadow: '3px 3px 6px #000' }}>
            {isStart ? '슈퍼 리액트 브라더스' : '게임 오버'}
        </h1>
        {gameState === 'GAME_OVER' && <p className="text-4xl mb-8">최종 점수: {score}</p>}
        <p className="text-2xl animate-pulse">{isStart ? '시작하려면 아무 키나 누르세요' : '다시 시작하려면 아무 키나 누르세요'}</p>
        {isStart && <p className="text-xl mt-4">이동: ← →  점프: ↑  엉덩이 찍기: ↓ (공중에서)</p>}
    </div>
  );
};

// --- Main App Component ---

export default function App() {
  const keys = useKeyboardControls();
  const [gameState, setGameState] = useState<GameState>('START');
  const [player, setPlayer] = useState<PlayerState>({
    id: 'player',
    position: { x: TILE_SIZE * 2, y: TILE_SIZE * 10 },
    size: PLAYER_SMALL_SIZE,
    velocity: { x: 0, y: 0 },
    onGround: false,
    isDead: false,
    isGroundPounding: false,
    powerUp: 'none',
    facing: 'right',
  });
  const [blocks, setBlocks] = useState<BlockState[]>([]);
  const [enemies, setEnemies] = useState<EnemyState[]>([]);
  const [coins, setCoins] = useState<CoinState[]>([]);
  const [mushrooms, setMushrooms] = useState<MushroomState[]>([]);
  const [score, setScore] = useState(0);
  const [cameraX, setCameraX] = useState(0);

  const resetGame = useCallback(() => {
    const { blocks: initialBlocks, enemies: initialEnemies } = generateLevel();
    setPlayer({
        id: 'player',
        position: { x: TILE_SIZE * 2, y: TILE_SIZE * 10 },
        size: PLAYER_SMALL_SIZE,
        velocity: { x: 0, y: 0 },
        onGround: false,
        isDead: false,
        isGroundPounding: false,
        powerUp: 'none',
        facing: 'right',
    });
    setBlocks(initialBlocks);
    setEnemies(initialEnemies);
    setCoins([]);
    setMushrooms([]);
    setScore(0);
    setCameraX(0);
    setGameState('PLAYING');
  }, []);

  const startGame = useCallback(() => {
    if (gameState === 'START' || gameState === 'GAME_OVER') {
        resetGame();
    }
  }, [gameState, resetGame]);

  const gameTick = useCallback(() => {
    if (gameState !== 'PLAYING') return;

    setPlayer(p => {
        if (p.isDead) return p;

        let newVel: Vector2D = { ...p.velocity };
        let newIsGroundPounding = p.isGroundPounding;
        let newFacing: 'left' | 'right' = p.facing;

        if (keys.down && !p.onGround && !p.isGroundPounding) {
            newIsGroundPounding = true;
        }

        if (newIsGroundPounding) {
            newVel.x = 0;
            newVel.y = PLAYER_GROUND_POUND_SPEED;
        } else {
            if (keys.left) {
                newVel.x = -PLAYER_SPEED;
                newFacing = 'left';
            }
            else if (keys.right) {
                newVel.x = PLAYER_SPEED;
                newFacing = 'right';
            }
            else newVel.x = 0;

            if (keys.up && p.onGround) {
                newVel.y = PLAYER_JUMP_STRENGTH;
            }

            newVel.y += GRAVITY;
            if (newVel.y > TERMINAL_VELOCITY) newVel.y = TERMINAL_VELOCITY;
        }

        let newPos: Vector2D = {
            x: p.position.x + newVel.x,
            y: p.position.y + newVel.y
        };

        let onGround = false;
        const blocksToDestroy: string[] = [];
        const blocksToUpdate: {id: string, type: BlockType}[] = [];
        const coinsToSpawn: CoinState[] = [];
        const mushroomsToSpawn: MushroomState[] = [];
        let scoreToAdd = 0;
        
        const playerRect = { ...newPos, ...p.size };
        
        // --- OPTIMIZATION: Only check for collisions with nearby blocks ---
        const searchRadius = TILE_SIZE * 4;
        const nearbyBlocks = blocks.filter(b =>
            b.position.x < playerRect.x + playerRect.width + searchRadius &&
            b.position.x + b.size.width > playerRect.x - searchRadius
        );

        nearbyBlocks.forEach(block => {
            const blockRect = { ...block.position, ...block.size };
            if (playerRect.x < blockRect.x + blockRect.width && playerRect.x + playerRect.width > blockRect.x) {
                // Head collision
                if (newVel.y < 0 && playerRect.y < blockRect.y + blockRect.height && p.position.y >= blockRect.y + blockRect.height) {
                    newVel.y = 0;
                    newPos.y = blockRect.y + blockRect.height;
                    if (block.type === BlockType.QUESTION) {
                        scoreToAdd += 100;
                        blocksToUpdate.push({ id: block.id, type: BlockType.QUESTION_USED });
                         if (Math.random() < 0.3) { // 30% chance for mushroom
                            mushroomsToSpawn.push({
                                id: `mush-${block.id}-${Date.now()}`,
                                position: { x: block.position.x, y: block.position.y },
                                size: { width: TILE_SIZE, height: TILE_SIZE },
                                velocity: { x: MUSHROOM_SPEED, y: -5 },
                            });
                        } else {
                            coinsToSpawn.push({
                                id: `coin-${block.id}-${Date.now()}`,
                                position: { x: block.position.x, y: block.position.y },
                                size: { width: TILE_SIZE / 2, height: TILE_SIZE / 2 },
                                spawnTime: Date.now()
                            });
                        }
                    } else if (block.type === BlockType.BRICK && p.powerUp === 'big') {
                        blocksToDestroy.push(block.id);
                        scoreToAdd += 50;
                    }
                }
                // Feet collision
                if (newVel.y >= 0 && playerRect.y + playerRect.height > blockRect.y && p.position.y + p.size.height <= blockRect.y) {
                    newVel.y = 0;
                    newPos.y = blockRect.y - p.size.height;
                    onGround = true;
                    if (newIsGroundPounding) {
                        if (block.type === BlockType.BRICK && block.position.y < (VIEWPORT_HEIGHT_TILES - 1) * TILE_SIZE) {
                            blocksToDestroy.push(block.id);
                            scoreToAdd += 50;
                        } else if (block.type === BlockType.QUESTION) {
                            scoreToAdd += 100;
                            blocksToUpdate.push({id: block.id, type: BlockType.QUESTION_USED});
                             if (Math.random() < 0.3) {
                                mushroomsToSpawn.push({
                                    id: `mush-${block.id}-${Date.now()}`,
                                    position: { x: block.position.x, y: block.position.y },
                                    size: { width: TILE_SIZE, height: TILE_SIZE },
                                    velocity: { x: MUSHROOM_SPEED, y: -5 },
                                });
                            } else {
                                coinsToSpawn.push({
                                    id: `coin-${block.id}-${Date.now()}`,
                                    position: { x: block.position.x, y: block.position.y },
                                    size: { width: TILE_SIZE / 2, height: TILE_SIZE / 2 },
                                    spawnTime: Date.now()
                                });
                            }
                        }
                        newVel.y = PLAYER_JUMP_STRENGTH / 2; // small bounce
                    }
                }
            }
        });
        
        playerRect.y = newPos.y;

        nearbyBlocks.forEach(block => {
            const blockRect = { ...block.position, ...block.size };
            if (playerRect.y + playerRect.height > blockRect.y && playerRect.y < blockRect.y + blockRect.height) {
                if (newVel.x > 0 && playerRect.x + playerRect.width > blockRect.x && p.position.x + p.size.width <= blockRect.x) {
                    newVel.x = 0;
                    newPos.x = blockRect.x - p.size.width;
                }
                if (newVel.x < 0 && playerRect.x < blockRect.x + blockRect.width && p.position.x >= blockRect.x + blockRect.width) {
                    newVel.x = 0;
                    newPos.x = blockRect.x + blockRect.width;
                }
            }
        });

        if (blocksToDestroy.length > 0 || blocksToUpdate.length > 0) {
            setBlocks(bs => {
                const updatedBlocks = bs.map(b => {
                    const update = blocksToUpdate.find(u => u.id === b.id);
                    return update ? { ...b, type: update.type } : b;
                });
                return updatedBlocks.filter(b => !blocksToDestroy.includes(b.id));
            });
        }
        if (coinsToSpawn.length > 0) setCoins(cs => [...cs, ...coinsToSpawn]);
        if (mushroomsToSpawn.length > 0) setMushrooms(ms => [...ms, ...mushroomsToSpawn]);
        if (scoreToAdd > 0) setScore(s => s + scoreToAdd);
        
        if (onGround) newIsGroundPounding = false;

        if (newPos.x < 0) newPos.x = 0;
        if (newPos.x + p.size.width > LEVEL_WIDTH) newPos.x = LEVEL_WIDTH - p.size.width;

        if (newPos.y > LEVEL_HEIGHT) return {...p, isDead: true};
        
        const targetCameraX = newPos.x - VIEWPORT_WIDTH / 2;
        setCameraX(Math.max(0, Math.min(targetCameraX, LEVEL_WIDTH - VIEWPORT_WIDTH)));

        return { ...p, position: newPos, velocity: newVel, onGround, isGroundPounding: newIsGroundPounding, facing: newFacing };
    });

    setEnemies(prevEnemies => {
        const updatedEnemies = prevEnemies.map(enemy => {
            let newVel = { ...enemy.velocity, y: enemy.velocity.y + GRAVITY };
            if (newVel.y > TERMINAL_VELOCITY) newVel.y = TERMINAL_VELOCITY;
            
            const searchRadius = TILE_SIZE * 3;
            const nearbyBlocks = blocks.filter(b =>
                b.position.x >= enemy.position.x - searchRadius &&
                b.position.x <= enemy.position.x + enemy.size.width + searchRadius
            );

            // Separate axis collision resolution
            let newPos = { x: enemy.position.x, y: enemy.position.y + newVel.y };

            // Y-axis collision
            for (const block of nearbyBlocks) {
                const blockRect = { ...block.position, ...block.size };
                if (newPos.x < blockRect.x + blockRect.width && newPos.x + enemy.size.width > blockRect.x) {
                    if (newVel.y >= 0 && newPos.y + enemy.size.height > blockRect.y && enemy.position.y + enemy.size.height <= blockRect.y) {
                        newVel.y = 0;
                        newPos.y = blockRect.y - enemy.size.height;
                    }
                }
            }
            
            // X-axis collision
            newPos.x += newVel.x;
             for (const block of nearbyBlocks) {
                const blockRect = { ...block.position, ...block.size };
                if (newPos.y + enemy.size.height > blockRect.y && newPos.y < blockRect.y + blockRect.height) {
                    if (newVel.x > 0 && newPos.x + enemy.size.width > blockRect.x && enemy.position.x + enemy.size.width <= blockRect.x) {
                        newVel.x *= -1;
                        newPos.x = blockRect.x - enemy.size.width;
                    }
                    if (newVel.x < 0 && newPos.x < blockRect.x + blockRect.width && enemy.position.x >= blockRect.x + blockRect.width) {
                        newVel.x *= -1;
                        newPos.x = blockRect.x + blockRect.width;
                    }
                }
            }

            return { ...enemy, position: newPos, velocity: newVel };
        });

        const playerRect = { ...player.position, ...player.size };
        const enemiesToKeep = [];
        for (const enemy of updatedEnemies) {
            const enemyRect = { ...enemy.position, ...enemy.size };
            
            if (playerRect.x < enemyRect.x + enemyRect.width && playerRect.x + playerRect.width > enemyRect.x &&
                playerRect.y < enemyRect.y + enemyRect.height && playerRect.y + playerRect.height > enemyRect.y) {
                
                const isFalling = player.velocity.y > 0;
                const isAbove = playerRect.y + playerRect.height < enemyRect.y + enemyRect.height / 2;
                const isGroundPounding = player.isGroundPounding;

                if (isGroundPounding || (isFalling && isAbove)) {
                    setScore(s => s + (isGroundPounding ? 500 : 200));
                    setPlayer(p => ({ 
                        ...p, 
                        velocity: { ...p.velocity, y: PLAYER_JUMP_STRENGTH / (isGroundPounding ? 1.2 : 1.5) },
                        isGroundPounding: false
                    }));
                } else {
                    setPlayer(p => {
                        if (p.powerUp === 'big') {
                            const newHeight = PLAYER_SMALL_SIZE.height;
                            const heightDiff = p.size.height - newHeight;
                            return {
                                ...p,
                                powerUp: 'none',
                                size: PLAYER_SMALL_SIZE,
                                position: { ...p.position, y: p.position.y + heightDiff },
                            };
                        }
                        return { ...p, isDead: true };
                    });
                    enemiesToKeep.push(enemy);
                }
            } else {
                enemiesToKeep.push(enemy);
            }
        }
        return enemiesToKeep;
    });

    setMushrooms(prevMushrooms => {
        const updatedMushrooms = prevMushrooms.map(m => {
            let newVel = { ...m.velocity, y: m.velocity.y + GRAVITY };
            if (newVel.y > TERMINAL_VELOCITY) newVel.y = TERMINAL_VELOCITY;

            const searchRadius = TILE_SIZE * 3;
            const nearbyBlocks = blocks.filter(b =>
                b.position.x >= m.position.x - searchRadius &&
                b.position.x <= m.position.x + m.size.width + searchRadius
            );

            // Separate axis collision resolution
            let newPos = { x: m.position.x, y: m.position.y + newVel.y };

            // Y-axis collision
            for (const block of nearbyBlocks) {
                const blockRect = { ...block.position, ...block.size };
                 if (newPos.x < blockRect.x + blockRect.width && newPos.x + m.size.width > blockRect.x) {
                    if (newVel.y >= 0 && newPos.y + m.size.height > blockRect.y && m.position.y + m.size.height <= blockRect.y) {
                        newVel.y = 0;
                        newPos.y = blockRect.y - m.size.height;
                    }
                 }
            }

            // X-axis collision
            newPos.x += newVel.x;
            for (const block of nearbyBlocks) {
                 const blockRect = { ...block.position, ...block.size };
                 if (newPos.y + m.size.height > blockRect.y && newPos.y < blockRect.y + blockRect.height) {
                    if (newVel.x < 0 && newPos.x < blockRect.x + blockRect.width && m.position.x >= blockRect.x + blockRect.width) {
                        newVel.x *= -1;
                        newPos.x = blockRect.x + blockRect.width;
                    }
                    if (newVel.x > 0 && newPos.x + m.size.width > blockRect.x && m.position.x + m.size.width <= blockRect.x) {
                        newVel.x *= -1;
                        newPos.x = block.position.x - m.size.width;
                    }
                }
            }
            return { ...m, position: newPos, velocity: newVel };
        });

        const playerRect = { ...player.position, ...player.size };
        return updatedMushrooms.filter(m => {
            const mushroomRect = { ...m.position, ...m.size };
            if (playerRect.x < mushroomRect.x + mushroomRect.width && playerRect.x + playerRect.width > mushroomRect.x &&
                playerRect.y < mushroomRect.y + mushroomRect.height && playerRect.y + playerRect.height > mushroomRect.y) {
                setScore(s => s + 1000);
                 setPlayer(p => {
                    if (p.powerUp === 'none') {
                        const newHeight = PLAYER_BIG_SIZE.height;
                        const heightDiff = newHeight - p.size.height;
                        return {
                            ...p,
                            powerUp: 'big',
                            size: PLAYER_BIG_SIZE,
                            position: { ...p.position, y: p.position.y - heightDiff }
                        };
                    }
                    return p;
                });
                return false; // remove mushroom
            }
            return true;
        });
    });

    const now = Date.now();
    setCoins(cs => cs.filter(coin => now - coin.spawnTime < 500));

    if (player.isDead) {
        setGameState('GAME_OVER');
    }

  }, [gameState, keys, blocks, player]);

  useGameLoop(gameTick);

  // --- OPTIMIZATION: Only render objects within the camera's view ---
  const renderBuffer = TILE_SIZE * 2;
  const visibleBlocks = blocks.filter(b => b.position.x >= cameraX - renderBuffer && b.position.x <= cameraX + VIEWPORT_WIDTH + renderBuffer);
  const visibleEnemies = enemies.filter(e => e.position.x >= cameraX - renderBuffer && e.position.x <= cameraX + VIEWPORT_WIDTH + renderBuffer);
  const visibleMushrooms = mushrooms.filter(m => m.position.x >= cameraX - renderBuffer && m.position.x <= cameraX + VIEWPORT_WIDTH + renderBuffer);
  const visibleCoins = coins.filter(c => c.position.x >= cameraX - renderBuffer && c.position.x <= cameraX + VIEWPORT_WIDTH + renderBuffer);


  return (
    <div className="flex justify-center items-center h-screen bg-gray-800">
      <div
        className="relative bg-blue-400 overflow-hidden border-4 border-black"
        style={{ width: VIEWPORT_WIDTH, height: VIEWPORT_HEIGHT }}
      >
        <div className="absolute top-0 left-0 transition-transform duration-75 ease-linear" style={{ transform: `translateX(-${cameraX}px)`}}>
            {visibleBlocks.map(block => <Block key={block.id} block={block} />)}
            {visibleEnemies.map(enemy => <Enemy key={enemy.id} enemy={enemy} />)}
            {visibleMushrooms.map(mushroom => <Mushroom key={mushroom.id} mushroom={mushroom} />)}
            {visibleCoins.map(coin => <Coin key={coin.id} coin={coin} />)}
            {gameState !== 'START' && <Player player={player} />}
        </div>
        <UI gameState={gameState} score={score} startGame={startGame} />
      </div>
    </div>
  );
}
