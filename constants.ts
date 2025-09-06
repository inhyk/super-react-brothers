export const TILE_SIZE = 48;
export const VIEWPORT_WIDTH_TILES = 25;
export const VIEWPORT_HEIGHT_TILES = 15;
export const LEVEL_WIDTH_TILES = 200; // 25 * 8
export const LEVEL_HEIGHT_TILES = 15;

export const VIEWPORT_WIDTH = TILE_SIZE * VIEWPORT_WIDTH_TILES;
export const VIEWPORT_HEIGHT = TILE_SIZE * VIEWPORT_HEIGHT_TILES;
export const LEVEL_WIDTH = TILE_SIZE * LEVEL_WIDTH_TILES;
export const LEVEL_HEIGHT = TILE_SIZE * LEVEL_HEIGHT_TILES;


export const GRAVITY = 0.8;
export const PLAYER_JUMP_STRENGTH = -22;
export const PLAYER_SPEED = 6;
export const TERMINAL_VELOCITY = 15;
export const PLAYER_GROUND_POUND_SPEED = 25;

export const ENEMY_SPEED = -1.5;
export const MUSHROOM_SPEED = 2;

export const PLAYER_SMALL_SIZE = { width: TILE_SIZE - 4, height: TILE_SIZE - 2 };
export const PLAYER_BIG_SIZE = { width: TILE_SIZE - 4, height: (TILE_SIZE - 2) * 2 };
