/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Tetromino } from '../constants';
import { motion } from 'motion/react';

interface PreviewProps {
  pieces: Tetromino[];
}

export const Preview: React.FC<PreviewProps> = ({ pieces }) => {
  return (
    <div className="flex flex-col gap-4">
      <h3 className="text-emerald-500/70 text-[10px] font-bold uppercase tracking-[0.2em] neon-text">Upcoming Pieces</h3>
      <div className="flex flex-col gap-3">
        {pieces.map((piece, i) => (
          <motion.div
            key={`${piece.type}-${i}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="w-24 h-24 glass-panel rounded-xl flex items-center justify-center p-2"
          >
            <div className="grid gap-[2px]" style={{ 
              gridTemplateColumns: `repeat(${piece.shape[0].length}, 1fr)`,
            }}>
              {piece.shape.map((row, y) => 
                row.map((cell, x) => (
                  <div 
                    key={`${y}-${x}`}
                    className={`w-4 h-4 rounded-sm ${cell !== 0 ? `block-${piece.type.toLowerCase()}` : ''}`}
                    style={{ 
                      backgroundColor: cell !== 0 ? piece.color : 'transparent',
                    }}
                  />
                ))
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

interface StatsProps {
  label: string;
  value: string | number;
  highlight?: boolean;
}

export const StatBox: React.FC<StatsProps> = ({ label, value, highlight }) => {
  return (
    <div className="glass-panel w-full rounded-xl p-6 flex flex-col items-center justify-center gap-1">
      <span className="text-emerald-500/70 text-[10px] uppercase tracking-widest font-bold">{label}</span>
      <div className={`text-3xl font-mono font-black tracking-tighter neon-text ${highlight ? 'text-white' : 'text-emerald-50'}`}>
        {value}
      </div>
    </div>
  );
};
