export interface Vector2D {
  x: number;
  y: number;
}

export interface GameObject {
  id: string;
  position: Vector2D;
  size: { width: number; height: number; };
}

export type PowerUpState = 'none' | 'big';

export interface PlayerState extends GameObject {
  velocity: Vector2D;
  onGround: boolean;
  isDead: boolean;
  isGroundPounding: boolean;
  powerUp: PowerUpState;
  facing: 'left' | 'right';
}

export enum BlockType {
  GROUND,
  BRICK,
  QUESTION,
  QUESTION_USED,
}

export interface BlockState extends GameObject {
  type: BlockType;
}

export interface EnemyState extends GameObject {
  velocity: Vector2D;
}

export interface MushroomState extends GameObject {
  velocity: Vector2D;
}

export interface CoinState extends GameObject {
  spawnTime: number;
}

export type GameState = 'START' | 'PLAYING' | 'GAME_OVER';
