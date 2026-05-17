/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect } from 'react';
import { COLS, ROWS, BLOCK_SIZE, COLORS } from '../constants';
import { useTetris } from '../hooks/useTetris';

interface GameBoardProps {
  gameState: ReturnType<typeof useTetris>['gameState'];
}

export const GameBoard: React.FC<GameBoardProps> = ({ gameState }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const draw = (ctx: CanvasRenderingContext2D) => {
    // Clear
    ctx.fillStyle = COLORS.background;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // Draw Grid (Subtle)
    ctx.strokeStyle = COLORS.gridLine;
    ctx.lineWidth = 1;
    for (let x = 0; x <= COLS; x++) {
      ctx.beginPath();
      ctx.moveTo(x * BLOCK_SIZE, 0);
      ctx.lineTo(x * BLOCK_SIZE, ROWS * BLOCK_SIZE);
      ctx.stroke();
    }
    for (let y = 0; y <= ROWS; y++) {
      ctx.beginPath();
      ctx.moveTo(0, y * BLOCK_SIZE);
      ctx.lineTo(COLS * BLOCK_SIZE, y * BLOCK_SIZE);
      ctx.stroke();
    }

    // Draw Fixed Blocks
    gameState.grid.forEach((row, y) => {
      row.forEach((color, x) => {
        if (color) {
          drawBlock(ctx, x, y, color);
        }
      });
    });

    // Draw Active Piece
    if (gameState.activePiece) {
      const { pos, tetromino } = gameState.activePiece;
      tetromino.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            drawBlock(ctx, pos.x + x, pos.y + y, tetromino.color, tetromino.glow);
          }
        });
      });

      // Ghost Piece (Optional refinement: shows where it will land)
      let ghostY = pos.y;
      // Simple collision for ghost
      // while (!checkCollision({ ...gameState.activePiece, pos: { x: pos.x, y: ghostY + 1 } }, gameState.grid, { x: 0, y: 0 })) {
      //   ghostY++;
      // }
      // This requires helper outside or passing it. Skipping for brevity unless requested.
    }
  };

  const drawBlock = (
    ctx: CanvasRenderingContext2D, 
    x: number, 
    y: number, 
    color: string, 
    glow?: string,
    type?: string
  ) => {
    const pad = 1;
    const r = 2;
    const bx = x * BLOCK_SIZE + pad;
    const by = y * BLOCK_SIZE + pad;
    const bw = BLOCK_SIZE - pad * 2;
    const bh = BLOCK_SIZE - pad * 2;

    // Use specific gradients based on type if possible, or build one
    const gradient = ctx.createLinearGradient(bx, by, bx + bw, by + bh);
    
    // Fallback gradients if type not provided or mapped
    if (color === '#00ffcc') { // I
      gradient.addColorStop(0, '#00ffcc');
      gradient.addColorStop(1, '#0088aa');
    } else if (color === '#ffff00') { // O
      gradient.addColorStop(0, '#ffcc00');
      gradient.addColorStop(1, '#aa8800');
    } else if (color === '#9900ff') { // T
      gradient.addColorStop(0, '#cc00ff');
      gradient.addColorStop(1, '#8800aa');
    } else if (color === '#33ff00') { // S
      gradient.addColorStop(0, '#00ff33');
      gradient.addColorStop(1, '#00aa22');
    } else if (color === '#ff0033') { // Z
      gradient.addColorStop(0, '#ff3300');
      gradient.addColorStop(1, '#aa2200');
    } else if (color === '#0066ff') { // J
      gradient.addColorStop(0, '#0066ff');
      gradient.addColorStop(1, '#0044aa');
    } else if (color === '#ff9900') { // L
      gradient.addColorStop(0, '#ff9900');
      gradient.addColorStop(1, '#aa6600');
    } else {
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, 'black');
    }

    if (glow) {
      ctx.shadowBlur = 10;
      ctx.shadowColor = glow;
    } else {
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = gradient;
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;

    // Rounded rect
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, r);
    ctx.fill();
    ctx.stroke();

    // Highlight
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.fillRect(bx + 2, by + 2, bw - 4, bh / 4);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const render = () => {
      draw(ctx);
      requestAnimationFrame(render);
    };

    const animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [gameState]);

  return (
    <div className="relative p-1 bg-[#051a0d] rounded-lg shadow-[0_0_40px_rgba(0,255,100,0.1)] border-[4px] border-[#004422]">
      <canvas
        ref={canvasRef}
        width={COLS * BLOCK_SIZE}
        height={ROWS * BLOCK_SIZE}
        className="rounded-sm"
        id="game-canvas"
      />
      {gameState.isPaused && !gameState.gameOver && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm rounded-lg">
          <span className="text-emerald-400 text-3xl font-bold tracking-tighter uppercase">Paused</span>
        </div>
      )}
    </div>
  );
};
