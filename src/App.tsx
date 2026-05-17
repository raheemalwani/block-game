/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Trophy, 
  Play, 
  RotateCcw, 
  Pause, 
  ArrowLeft, 
  ArrowRight, 
  ArrowDown, 
  ArrowUp,
  Gamepad2,
} from 'lucide-react';
import { useTetris } from './hooks/useTetris';
import { GameBoard } from './components/GameBoard';
import { Preview, StatBox } from './components/UI';

type Screen = 'HOME' | 'GAME';

export default function App() {
  const [screen, setScreen] = useState<Screen>('HOME');
  const [highScore, setHighScore] = useState<number>(() => {
    return Number(localStorage.getItem('blockbuster-highscore')) || 0;
  });
  const [isNewHighScore, setIsNewHighScore] = useState(false);

  const {
    gameState,
    moveSide,
    manualRotate,
    drop,
    hardDrop,
    resetGame,
    togglePause,
  } = useTetris();

  // Save/Update high score
  useEffect(() => {
    if (gameState.score > highScore) {
      setHighScore(gameState.score);
      localStorage.setItem('blockbuster-highscore', String(gameState.score));
      if (!isNewHighScore && gameState.score > 0) {
        setIsNewHighScore(true);
      }
    }
  }, [gameState.score, highScore, isNewHighScore]);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'GAME' || gameState.gameOver || gameState.isPaused) return;

      switch (e.key) {
        case 'ArrowLeft':
          moveSide(-1);
          break;
        case 'ArrowRight':
          moveSide(1);
          break;
        case 'ArrowDown':
          drop();
          break;
        case 'ArrowUp':
          manualRotate();
          break;
        case ' ':
          hardDrop();
          break;
        case 'p':
        case 'Escape':
          togglePause();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [screen, gameState, moveSide, manualRotate, drop, hardDrop, togglePause]);

  const startGame = () => {
    setIsNewHighScore(false);
    resetGame();
    setScreen('GAME');
  };

  return (
    <div className="h-screen w-full flex flex-col bg-[#020804] text-emerald-50 font-sans overflow-hidden">
      {/* Header */}
      <header className="h-16 flex items-center justify-between px-10 border-b border-emerald-900/50 bg-[#051a0d] shrink-0">
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 block-t rounded-sm" />
          <h1 className="text-2xl font-black tracking-widest neon-text text-emerald-400">BLOCK BUSTER</h1>
        </div>
        <div className="flex items-center gap-8">
          <div className="flex flex-col items-end">
            <span className="text-[10px] uppercase tracking-tighter text-emerald-600">High Score</span>
            <span className="text-xl font-mono font-bold text-white">{highScore.toLocaleString()}</span>
          </div>
          <div className="h-8 w-[1px] bg-emerald-900" />
          <button 
            onClick={screen === 'HOME' ? startGame : resetGame}
            className="px-6 py-2 bg-emerald-500 text-[#020804] font-bold rounded hover:bg-emerald-400 transition-colors uppercase text-sm tracking-wider shadow-[0_0_20px_rgba(16,185,129,0.3)] active:scale-95"
          >
            {screen === 'HOME' ? 'Play Now' : 'Reset'}
          </button>
        </div>
      </header>

      <main className="flex-1 flex p-6 gap-6 overflow-hidden">
        <AnimatePresence mode="wait">
          {screen === 'HOME' ? (
            <motion.div
              key="home"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex-1 flex flex-col items-center justify-center p-6 relative gap-12"
            >
              <div className="text-center space-y-4">
                <h2 className="text-8xl md:text-9xl font-black uppercase tracking-tighter neon-text text-white leading-none italic">
                  ARCADE<br /><span className="text-emerald-500">ENGINE</span>
                </h2>
                <div className="flex items-center justify-center gap-4 text-emerald-700 uppercase tracking-[0.5em] text-xs font-bold">
                  <span>Version 4.2.0</span>
                  <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_#10b981]" />
                  <span>Low Latency</span>
                </div>
              </div>

              <div className="flex gap-6">
                <button
                  onClick={startGame}
                  className="group relative px-16 py-6 glass-panel rounded-2xl overflow-hidden hover:scale-105 active:scale-95 transition-all shadow-[0_0_50px_rgba(16,185,129,0.1)]"
                >
                  <span className="relative z-10 text-2xl font-black uppercase italic tracking-widest text-emerald-400 group-hover:text-white transition-colors">START GAME</span>
                  <div className="absolute inset-0 bg-emerald-500/10 translate-y-full group-hover:translate-y-0 transition-transform" />
                </button>
              </div>

              <div className="grid grid-cols-4 gap-12 opacity-10">
                <ArrowLeft size={48} />
                <ArrowRight size={48} />
                <ArrowUp size={48} />
                <ArrowDown size={48} />
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="game"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex-1 flex gap-6"
            >
              {/* Sidebar Left */}
              <aside className="w-64 flex flex-col gap-6 shrink-0">
                <StatBox label="Current Points" value={gameState.score.toLocaleString()} highlight />
                
                <div className="glass-panel rounded-xl p-6 flex flex-col gap-4">
                  <div className="flex justify-between items-center">
                    <span className="text-xs uppercase tracking-widest text-emerald-500/70">Level</span>
                    <span className="text-xl font-bold text-white neon-text">{gameState.level}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-xs uppercase tracking-widest text-emerald-500/70">Lines</span>
                    <span className="text-xl font-bold text-white neon-text">{gameState.lines}</span>
                  </div>
                </div>

                <div className="mt-auto glass-panel rounded-xl p-4">
                  <h3 className="text-[10px] uppercase tracking-[0.2em] mb-4 text-center text-emerald-600 font-bold">Standard Controls</h3>
                  <div className="grid grid-cols-1 gap-2 text-[10px] uppercase tracking-wider font-bold text-emerald-300/60">
                    <div className="flex justify-between items-center bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                      <span>Arrows</span>
                      <span>Move</span>
                    </div>
                    <div className="flex justify-between items-center bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                      <span>Up</span>
                      <span>Rotate</span>
                    </div>
                    <div className="flex justify-between items-center bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                      <span>Down</span>
                      <span>Fast</span>
                    </div>
                    <div className="flex justify-between items-center bg-emerald-950/20 p-2 rounded border border-emerald-900/30">
                      <span>Space</span>
                      <span>Hard</span>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Main Game Segment */}
              <section className="flex-1 flex justify-center items-center py-2 relative">
                <GameBoard gameState={gameState} />
                
                {/* Mobile controls inside center for small screens? 
                    Actually the design shows them at the bottom. 
                    I'll keep them but style according to theme. */}
                <div className="md:hidden absolute bottom-4 left-0 right-0 p-4 flex flex-col gap-2 z-20">
                    <div className="grid grid-cols-3 gap-2">
                       <button onClick={() => moveSide(-1)} className="h-12 glass-panel rounded-lg flex items-center justify-center active:bg-emerald-500/20"><ArrowLeft size={20}/></button>
                       <button onClick={manualRotate} className="h-12 glass-panel rounded-lg flex items-center justify-center active:bg-emerald-500/20"><ArrowUp size={20}/></button>
                       <button onClick={() => moveSide(1)} className="h-12 glass-panel rounded-lg flex items-center justify-center active:bg-emerald-500/20"><ArrowRight size={20}/></button>
                    </div>
                    <button onClick={drop} className="h-12 glass-panel rounded-lg flex items-center justify-center active:bg-emerald-500/20"><ArrowDown size={20}/></button>
                </div>
              </section>

              {/* Sidebar Right */}
              <aside className="w-64 flex flex-col gap-6 shrink-0">
                <div className="glass-panel rounded-xl p-6">
                  <Preview pieces={gameState.nextPieces} />
                </div>
                
                <div className="mt-auto flex flex-col gap-3">
                  <button 
                    onClick={togglePause}
                    className="w-full py-4 glass-panel border-emerald-500/50 hover:bg-emerald-500/10 text-emerald-400 font-bold uppercase tracking-widest text-xs transition-all shadow-[0_0_15px_rgba(0,255,100,0.1)] active:scale-95"
                  >
                    Pause Game
                  </button>
                  <button 
                    onClick={() => {
                      resetGame();
                      setScreen('HOME');
                    }}
                    className="w-full py-4 glass-panel border-red-500/50 hover:bg-red-500/10 text-red-400 font-bold uppercase tracking-widest text-xs transition-all active:scale-95"
                  >
                    Quit Session
                  </button>
                </div>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="h-12 flex items-center justify-center px-10 bg-black/80 text-[10px] uppercase tracking-widest text-emerald-900 shrink-0 font-bold">
        <div className="flex gap-12">
          <span className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-900" /> System Active
          </span>
          <span>Engine v4.2.0 • Low Latency Mode</span>
          <span className="text-emerald-700/50 italic">Session: {new Date().toLocaleTimeString()}</span>
        </div>
      </footer>

      {/* GameOver Modal refinement */}
      <AnimatePresence>
        {gameState.gameOver && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-xl p-6"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              className="max-w-md w-full glass-panel rounded-3xl p-12 text-center shadow-[0_0_100px_rgba(0,255,100,0.2)]"
            >
              <h2 className="text-6xl font-black italic uppercase tracking-tighter text-white mb-6 leading-none neon-text">
                GAME<br /><span className="text-red-500">OVER</span>
              </h2>
              
              <div className="grid grid-cols-2 gap-4 mb-10 text-left">
                <div className="p-4 glass-panel rounded-2xl bg-black/40">
                  <div className="text-[10px] text-emerald-500/50 uppercase font-black tracking-widest mb-1">Points Earned</div>
                  <div className="font-mono text-3xl text-white neon-text">{gameState.score.toLocaleString()}</div>
                </div>
                <div className="p-4 glass-panel rounded-2xl bg-black/40">
                  <div className="text-[10px] text-emerald-500/50 uppercase font-black tracking-widest mb-1">High Score</div>
                  <div className="font-mono text-3xl text-emerald-400 neon-text">{highScore.toLocaleString()}</div>
                </div>
              </div>

              {isNewHighScore && (
                <div className="mb-10 text-yellow-500 font-black uppercase text-sm tracking-[0.4em] italic drop-shadow-[0_0_10px_#eab308]">
                  New Evolution Record
                </div>
              )}

              <div className="flex flex-col gap-4">
                <button
                  onClick={startGame}
                  className="w-full py-5 bg-emerald-500 text-black font-black uppercase italic rounded-xl flex items-center justify-center gap-3 hover:bg-emerald-400 transition-all shadow-[0_0_30px_rgba(16,185,129,0.3)] active:scale-95"
                >
                  <RotateCcw size={20} /> Play Again
                </button>
                <button
                  onClick={() => {
                    resetGame();
                    setScreen('HOME');
                  }}
                  className="w-full py-4 text-emerald-600 font-bold uppercase text-[10px] tracking-widest hover:text-emerald-400 transition-colors"
                >
                  Return to Main Menu
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

