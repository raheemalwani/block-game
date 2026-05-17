/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export const COLS = 10;
export const ROWS = 20;
export const BLOCK_SIZE = 30;

export type TetrominoType = 'I' | 'J' | 'L' | 'O' | 'S' | 'T' | 'Z';

export interface Tetromino {
  shape: number[][];
  color: string;
  glow: string;
  type: TetrominoType;
}

export const TETROMINOS: Record<TetrominoType, Tetromino> = {
  I: {
    shape: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
    color: '#00ffcc', // Neon Cyan
    glow: 'rgba(0, 255, 204, 0.6)',
    type: 'I',
  },
  J: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#0066ff', // Neon Blue
    glow: 'rgba(0, 102, 255, 0.6)',
    type: 'J',
  },
  L: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#ff9900', // Neon Orange
    glow: 'rgba(255, 153, 0, 0.6)',
    type: 'L',
  },
  O: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#ffff00', // Neon Yellow
    glow: 'rgba(255, 255, 0, 0.6)',
    type: 'O',
  },
  S: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
    color: '#33ff00', // Neon Green
    glow: 'rgba(51, 255, 0, 0.6)',
    type: 'S',
  },
  T: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
    color: '#9900ff', // Neon Purple
    glow: 'rgba(153, 0, 255, 0.6)',
    type: 'T',
  },
  Z: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
    color: '#ff0033', // Neon Red
    glow: 'rgba(255, 0, 51, 0.6)',
    type: 'Z',
  },
};

export const COLORS = {
  background: '#020804', // Deep Royal Dark Green/Black
  gridLine: 'rgba(0, 255, 136, 0.05)', // Royal Green tint
  emptyBlock: '#010502',
};

export const POINTS = {
  SINGLE: 100,
  DOUBLE: 300,
  TRIPLE: 500,
  TETRIS: 800,
  SOFT_DROP: 1,
  HARD_DROP: 2,
};

export const LEVEL_SPEEDS: Record<number, number> = {
  1: 800,
  2: 720,
  3: 630,
  4: 550,
  5: 470,
  6: 380,
  7: 300,
  8: 220,
  9: 150,
  10: 100,
};
