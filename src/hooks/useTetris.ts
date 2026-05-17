/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { 
  COLS, 
  ROWS, 
  TETROMINOS, 
  Tetromino, 
  TetrominoType, 
  POINTS, 
  LEVEL_SPEEDS 
} from '../constants';
import { sounds } from '../services/sounds';

type Grid = (string | null)[][];

interface GameState {
  grid: Grid;
  activePiece: ActivePiece | null;
  nextPieces: Tetromino[];
  score: number;
  level: number;
  lines: number;
  gameOver: boolean;
  isPaused: boolean;
}

interface ActivePiece {
  pos: { x: number; y: number };
  tetromino: Tetromino;
  collided: boolean;
}

const createGrid = (): Grid => 
  Array.from({ length: ROWS }, () => Array(COLS).fill(null));

const getRandomTetromino = (): Tetromino => {
  const types: TetrominoType[] = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];
  const randomType = types[Math.floor(Math.random() * types.length)];
  return TETROMINOS[randomType];
};

export const useTetris = () => {
  const [gameState, setGameState] = useState<GameState>({
    grid: createGrid(),
    activePiece: null,
    nextPieces: [getRandomTetromino(), getRandomTetromino(), getRandomTetromino()],
    score: 0,
    level: 1,
    lines: 0,
    gameOver: false,
    isPaused: false,
  });

  const dropTime = useRef<number | null>(LEVEL_SPEEDS[1]);
  const gameLoopRef = useRef<number | null>(null);

  const resetGame = useCallback(() => {
    setGameState({
      grid: createGrid(),
      activePiece: spawnPiece([getRandomTetromino(), getRandomTetromino(), getRandomTetromino()]),
      nextPieces: [getRandomTetromino(), getRandomTetromino(), getRandomTetromino()],
      score: 0,
      level: 1,
      lines: 0,
      gameOver: false,
      isPaused: false,
    });
    dropTime.current = LEVEL_SPEEDS[1];
  }, []);

  const spawnPiece = (next: Tetromino[]): ActivePiece => {
    const tetromino = next[0];
    return {
      pos: { x: Math.floor(COLS / 2) - 1, y: 0 },
      tetromino,
      collided: false,
    };
  };

  const checkCollision = (piece: ActivePiece, grid: Grid, move: { x: number; y: number }): boolean => {
    const { shape } = piece.tetromino;
    for (let y = 0; y < shape.length; y++) {
      for (let x = 0; x < shape[y].length; x++) {
        if (shape[y][x] !== 0) {
          const newX = piece.pos.x + x + move.x;
          const newY = piece.pos.y + y + move.y;

          if (
            newX < 0 || 
            newX >= COLS || 
            newY >= ROWS ||
            (newY >= 0 && grid[newY][newX] !== null)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  };

  const rotate = (matrix: number[][]): number[][] => {
    const rotated = matrix[0].map((_, index) => matrix.map(col => col[index]));
    return rotated.map(row => row.reverse());
  };

  const clearLines = (newGrid: Grid) => {
    let linesCleared = 0;
    const finalGrid = newGrid.reduce((acc, row) => {
      if (row.every(cell => cell !== null)) {
        linesCleared++;
        acc.unshift(Array(COLS).fill(null));
        return acc;
      }
      acc.push(row);
      return acc;
    }, [] as Grid);

    return { finalGrid, linesCleared };
  };

  const drop = useCallback(() => {
    setGameState(prev => {
      if (prev.gameOver || prev.isPaused || !prev.activePiece) return prev;

      if (!checkCollision(prev.activePiece, prev.grid, { x: 0, y: 1 })) {
        return {
          ...prev,
          activePiece: {
            ...prev.activePiece,
            pos: { ...prev.activePiece.pos, y: prev.activePiece.pos.y + 1 },
          }
        };
      } else {
        // Collided
        if (prev.activePiece.pos.y < 1) {
          sounds.playGameOver();
          return { ...prev, gameOver: true };
        }

        const newGrid = [...prev.grid.map(row => [...row])];
        const { shape, color } = prev.activePiece.tetromino;
        shape.forEach((row, y) => {
          row.forEach((value, x) => {
            if (value !== 0) {
              const gridY = prev.activePiece!.pos.y + y;
              const gridX = prev.activePiece!.pos.x + x;
              if (gridY >= 0) newGrid[gridY][gridX] = color;
            }
          });
        });

        const { finalGrid, linesCleared } = clearLines(newGrid);
        if (linesCleared > 0) sounds.playClear();
        
        let newScore = prev.score;
        if (linesCleared > 0) {
          const scoreMap = [0, POINTS.SINGLE, POINTS.DOUBLE, POINTS.TRIPLE, POINTS.TETRIS];
          newScore += scoreMap[linesCleared] * prev.level;
        }

        const newLines = prev.lines + linesCleared;
        const newLevel = Math.floor(newLines / 10) + 1;
        dropTime.current = LEVEL_SPEEDS[Math.min(newLevel, 10)];

        const nextQueue = [...prev.nextPieces.slice(1), getRandomTetromino()];
        
        return {
          ...prev,
          grid: finalGrid,
          activePiece: spawnPiece(prev.nextPieces),
          nextPieces: nextQueue,
          score: newScore,
          lines: newLines,
          level: newLevel,
        };
      }
    });
  }, []);

  const moveSide = (dir: number) => {
    setGameState(prev => {
      if (prev.gameOver || prev.isPaused || !prev.activePiece) return prev;
      if (!checkCollision(prev.activePiece, prev.grid, { x: dir, y: 0 })) {
        sounds.playMove();
        return {
          ...prev,
          activePiece: {
            ...prev.activePiece,
            pos: { ...prev.activePiece.pos, x: prev.activePiece.pos.x + dir },
          }
        };
      }
      return prev;
    });
  };

  const manualRotate = () => {
    setGameState(prev => {
      if (prev.gameOver || prev.isPaused || !prev.activePiece) return prev;
      const rotatedShape = rotate(prev.activePiece.tetromino.shape);
      const clonedPiece = {
        ...prev.activePiece,
        tetromino: { ...prev.activePiece.tetromino, shape: rotatedShape }
      };

      if (!checkCollision(clonedPiece, prev.grid, { x: 0, y: 0 })) {
        sounds.playRotate();
        return { ...prev, activePiece: clonedPiece };
      }
      // Wall kick logic (basic)
      if (!checkCollision(clonedPiece, prev.grid, { x: -1, y: 0 })) {
        sounds.playRotate();
        return { ...prev, activePiece: { ...clonedPiece, pos: { ...clonedPiece.pos, x: clonedPiece.pos.x - 1 } } };
      }
      if (!checkCollision(clonedPiece, prev.grid, { x: 1, y: 0 })) {
        sounds.playRotate();
        return { ...prev, activePiece: { ...clonedPiece, pos: { ...clonedPiece.pos, x: clonedPiece.pos.x + 1 } } };
      }

      return prev;
    });
  };

  const hardDrop = () => {
    setGameState(prev => {
      if (prev.gameOver || prev.isPaused || !prev.activePiece) return prev;
      sounds.playMove(); // Thud sound or double move
      let yOffset = 0;
      while (!checkCollision(prev.activePiece, prev.grid, { x: 0, y: yOffset + 1 })) {
        yOffset++;
      }
      
      const newGrid = [...prev.grid.map(row => [...row])];
      const { shape, color } = prev.activePiece.tetromino;
      shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            const gridY = prev.activePiece!.pos.y + y + yOffset;
            const gridX = prev.activePiece!.pos.x + x;
            if (gridY >= 0) newGrid[gridY][gridX] = color;
          }
        });
      });

      const { finalGrid, linesCleared } = clearLines(newGrid);
      const newScore = prev.score + (yOffset * POINTS.HARD_DROP) + 
                       ([0, POINTS.SINGLE, POINTS.DOUBLE, POINTS.TRIPLE, POINTS.TETRIS][linesCleared] * prev.level);
      
      const newLines = prev.lines + linesCleared;
      const newLevel = Math.floor(newLines / 10) + 1;
      dropTime.current = LEVEL_SPEEDS[Math.min(newLevel, 10)];

      return {
        ...prev,
        grid: finalGrid,
        activePiece: spawnPiece(prev.nextPieces),
        nextPieces: [...prev.nextPieces.slice(1), getRandomTetromino()],
        score: newScore,
        lines: newLines,
        level: newLevel,
      };
    });
  };

  const togglePause = () => {
    setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
  };

  useEffect(() => {
    if (!gameState.gameOver && !gameState.isPaused) {
      const interval = setInterval(() => {
        drop();
      }, dropTime.current || 1000);
      return () => clearInterval(interval);
    }
  }, [drop, gameState.gameOver, gameState.isPaused]);

  // Initial spawn
  useEffect(() => {
    if (!gameState.activePiece && !gameState.gameOver) {
      setGameState(prev => ({
        ...prev,
        activePiece: spawnPiece(prev.nextPieces)
      }));
    }
  }, [gameState.activePiece, gameState.gameOver]);

  return {
    gameState,
    moveSide,
    manualRotate,
    drop,
    hardDrop,
    resetGame,
    togglePause,
  };
};
