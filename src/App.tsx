/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Menu, 
  HelpCircle, 
  History as HistoryIcon, 
  Settings, 
  Plus, 
  Hand, 
  Scissors as ScissorsIcon, 
  Square,
  TrendingUp,
  Coins,
  ShieldCheck,
  ChevronRight
} from 'lucide-react';
import confetti from 'canvas-confetti';

type Move = 'ROCK' | 'PAPER' | 'SCISSORS' | null;
type Result = 'WIN' | 'LOSS' | 'DRAW' | null;

interface GameHistory {
  id: string;
  move: Move;
  cpuMove: Move;
  result: Result;
  amount: number;
}

const MULTIPLIERS = [
  { id: 'x2', label: 'x2', sub: 'DOUBLE GAIN', value: 2, color: 'purple' },
  { id: 'x3', label: 'x3', sub: 'TRIPLE IMPACT', value: 3, color: 'purple' },
  { id: 'x5', label: 'x5', sub: 'GOD MODE', value: 5, color: 'purple' },
];

const MOVES = [
  { id: 'ROCK', label: 'ROCK', icon: Hand, color: 'purple' },
  { id: 'SCISSORS', label: 'SCISSORS', icon: ScissorsIcon, color: 'blue' },
  { id: 'PAPER', label: 'PAPER', icon: Square, color: 'green' },
];

export default function App() {
  const [balance, setBalance] = useState(17990);
  const [betAmount, setBetAmount] = useState(1450);
  const [selectedMove, setSelectedMove] = useState<Move>(null);
  const [activeMultiplier, setActiveMultiplier] = useState(1);
  const [streak, setStreak] = useState(5);
  const [gameState, setGameState] = useState<'IDLE' | 'PLAYING' | 'RESULT'>('IDLE');
  const [cpuMove, setCpuMove] = useState<Move>(null);
  const [gameResult, setGameResult] = useState<Result>(null);
  const [history, setHistory] = useState<GameHistory[]>([]);
  const [countdown, setCountdown] = useState(25);

  // Logic to resolve result
  const resolveResult = (player: Move, cpu: Move): Result => {
    if (player === cpu) return 'DRAW';
    if (
      (player === 'ROCK' && cpu === 'SCISSORS') ||
      (player === 'PAPER' && cpu === 'ROCK') ||
      (player === 'SCISSORS' && cpu === 'PAPER')
    ) return 'WIN';
    return 'LOSS';
  };

  const handleBet = useCallback(() => {
    if (!selectedMove || gameState !== 'IDLE' || balance < betAmount) return;

    setGameState('PLAYING');
    
    // Simulate AI thinking
    setTimeout(() => {
      const possibleMoves: Move[] = ['ROCK', 'PAPER', 'SCISSORS'];
      const aiMove = possibleMoves[Math.floor(Math.random() * possibleMoves.length)];
      const result = resolveResult(selectedMove, aiMove);
      
      setCpuMove(aiMove);
      setGameResult(result);
      setGameState('RESULT');

      if (result === 'WIN') {
        const winnings = betAmount * activeMultiplier;
        setBalance(prev => prev + winnings);
        setStreak(prev => prev + 1);
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#7b2ff7', '#00f0ff', '#39ff14']
        });
      } else if (result === 'LOSS') {
        setBalance(prev => prev - betAmount);
        setStreak(0);
      }

      setHistory(prev => [
        { id: Date.now().toString(), move: selectedMove, cpuMove: aiMove, result, amount: result === 'WIN' ? betAmount * activeMultiplier : -betAmount },
        ...prev.slice(0, 4) // Show last 5
      ]);

      setCountdown(prev => prev + 1);

      // Reset after some time
      setTimeout(() => {
        setGameState('IDLE');
        setCpuMove(null);
        setGameResult(null);
        setSelectedMove(null);
      }, 3000);
    }, 1500);
  }, [selectedMove, gameState, balance, betAmount, activeMultiplier]);

  const adjustBet = (type: 'MIN' | 'HALF' | 'DOUBLE' | 'MAX') => {
    if (type === 'MIN') setBetAmount(10);
    if (type === 'HALF') setBetAmount(Math.floor(betAmount / 2));
    if (type === 'DOUBLE') setBetAmount(betAmount * 2);
    if (type === 'MAX') setBetAmount(balance);
  };

  return (
    <div className="relative min-h-screen bg-surface-dark overflow-hidden flex flex-col p-4 md:p-6 lg:p-10 font-sans">
      <div className="scanline" />

      {/* Top HUD */}
      <header className="flex items-center justify-between z-10">
        <div className="flex items-center gap-2">
          <button className="p-2 glass-panel rounded hover:bg-white/10 transition-colors">
            <Menu className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 glass-panel rounded hover:bg-white/10 transition-colors">
            <HelpCircle className="w-5 h-5 text-gray-400" />
          </button>
          <button className="p-2 glass-panel rounded hover:bg-white/10 transition-colors">
            <HistoryIcon className="w-5 h-5 text-gray-400" />
          </button>
        </div>

        <div className="absolute left-1/2 -translate-x-1/2 flex flex-col items-center">
          <span className="text-[10px] font-mono tracking-widest text-[#00f0ff] uppercase mb-1">Recent Activities</span>
          <div className="flex gap-1">
            {history.map((h, i) => (
              <div 
                key={h.id} 
                className={`w-6 h-6 rounded-full flex items-center justify-center border text-[10px] ${
                  h.result === 'WIN' ? 'border-neon-green text-neon-green' : 
                  h.result === 'LOSS' ? 'border-neon-red text-neon-red' : 
                  'border-neon-blue text-neon-blue'
                }`}
              >
                {h.move?.[0]}
              </div>
            ))}
            {[...Array(Math.max(0, 5 - history.length))].map((_, i) => (
              <div key={i} className="w-6 h-6 rounded-full border border-white/10" />
            ))}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 px-4 py-2 glass-panel rounded-full overflow-hidden">
            <span className="text-neon-blue font-mono text-sm tracking-tighter">
              ${balance.toLocaleString()}
            </span>
            <button className="bg-neon-blue/20 hover:bg-neon-blue/30 p-1 rounded-full text-neon-blue transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>
          <button className="p-2 glass-panel rounded hover:bg-white/10">
            <Settings className="w-5 h-5 text-gray-400" />
          </button>
        </div>
      </header>

      {/* Main Stage */}
      <main className="flex-1 flex flex-col items-center justify-center relative mt-12">
        <div className="absolute top-0 text-center">
          <motion.h1 
            key={countdown}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="text-8xl font-display font-bold text-neon-blue leading-none"
          >
            {countdown}
          </motion.h1>
          <p className="text-xs font-mono tracking-[0.3em] text-gray-500 uppercase">Rounds Dispute</p>
        </div>

        {/* Combat Visuals */}
        <div className="w-full max-w-5xl h-[400px] relative flex items-center justify-center">
          {/* Background Image Placeholder / Neon Grid */}
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-blue-900/10 to-transparent flex items-center justify-center">
             <div className="w-full h-full opacity-20 bg-[linear-gradient(rgba(0,240,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(0,240,255,0.1)_1px,transparent_1px)] bg-[size:40px_40px]" />
          </div>

          {/* Player Hand */}
          <motion.div 
            animate={{
               x: gameState === 'PLAYING' ? [0, 20, 0] : 0,
               scale: selectedMove ? 1.2 : 1
            }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className={`absolute left-[10%] p-8 rounded-2xl glass-panel relative z-10 ${selectedMove ? 'neon-border-purple' : ''}`}
          >
            <div className="absolute -top-12 left-0 text-left">
              <span className="text-[10px] font-mono text-gray-500 block">PLAYER_01</span>
              <span className="text-2xl font-display text-neon-purple font-bold italic tracking-wider">STREAK: {streak}</span>
            </div>
            {selectedMove ? (
              <MoveIcon move={selectedMove} className="w-32 h-32 text-neon-purple drop-shadow-[0_0_15px_#7b2ff7]" />
            ) : (
              <Hand className="w-32 h-32 text-gray-700 opacity-30" />
            )}
          </motion.div>

          <div className="text-4xl font-display font-black text-gray-800 italic uppercase">VS</div>

          {/* CPU Hand */}
          <motion.div 
             animate={{
              x: gameState === 'PLAYING' ? [0, -20, 0] : 0,
              scale: cpuMove ? 1.2 : 1
            }}
            transition={{ repeat: Infinity, duration: 0.5 }}
            className={`absolute right-[10%] p-8 rounded-2xl glass-panel relative z-10 ${cpuMove ? 'neon-border-blue' : ''}`}
          >
            <div className="absolute -top-12 right-0 text-right">
              <span className="text-[10px] font-mono text-gray-500 block">CPU_OPTIMUS</span>
              <span className="text-2xl font-display text-neon-blue font-bold italic tracking-wider">DIFFICULTY: ACE</span>
            </div>
            {cpuMove ? (
              <MoveIcon move={cpuMove} className="w-32 h-32 text-neon-blue drop-shadow-[0_0_15px_#00f0ff]" />
            ) : (
              <motion.div 
                animate={{ rotate: 360 }} 
                transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                className="w-32 h-32 flex items-center justify-center"
              >
                <Settings className="w-20 h-20 text-gray-700 opacity-20" />
              </motion.div>
            )}
          </motion.div>

          {/* Result Glow */}
          <AnimatePresence>
            {gameResult && (
              <motion.div
                initial={{ opacity: 0, scale: 0.5 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 2 }}
                className={`absolute inset-0 flex items-center justify-center z-20 pointer-events-none`}
              >
                <div className={`px-20 py-10 rounded-full blur-3xl opacity-30 ${
                  gameResult === 'WIN' ? 'bg-neon-green' : 
                  gameResult === 'LOSS' ? 'bg-neon-red' : 
                  'bg-neon-blue'
                }`} />
                <h2 className={`text-9xl font-display font-black italic tracking-tighter ${
                   gameResult === 'WIN' ? 'text-neon-green drop-shadow-[0_0_30px_#39ff14]' : 
                   gameResult === 'LOSS' ? 'text-neon-red drop-shadow-[0_0_30px_#ff3131]' : 
                   'text-neon-blue drop-shadow-[0_0_30px_#00f0ff]'
                }`}>
                  {gameResult}
                </h2>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Footer Controls */}
      <footer className="grid grid-cols-12 gap-6 mt-6 z-10">
        {/* Multipliers */}
        <section className="col-span-3 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[10px] font-mono text-neon-blue uppercase mb-2">
            <TrendingUp className="w-3 h-3" /> Increase your winnings
          </div>
          {MULTIPLIERS.map((m) => (
            <div key={m.id} className={`glass-panel p-3 rounded-lg flex items-center justify-between group transition-all ${activeMultiplier === m.value ? 'bg-neon-purple/20 border-neon-purple' : 'hover:border-white/20'}`}>
              <div>
                <h3 className={`text-2xl font-display font-bold leading-none ${activeMultiplier === m.value ? 'text-neon-purple' : 'text-white'}`}>{m.label}</h3>
                <p className="text-[8px] font-mono text-gray-500 uppercase">{m.sub}</p>
              </div>
              <button 
                onClick={() => setActiveMultiplier(m.value)}
                className={`px-3 py-1.5 rounded-sm text-[10px] font-mono tracking-widest transition-all ${
                  activeMultiplier === m.value 
                    ? 'bg-neon-purple text-white shadow-[0_0_10px_#7b2ff7]' 
                    : 'border border-neon-purple text-neon-purple hover:bg-neon-purple/10'
                }`}
              >
                ACTIVATE
              </button>
            </div>
          ))}
        </section>

        {/* Move Selectors */}
        <section className="col-span-6 flex flex-col items-center gap-3">
          <div className="text-[10px] font-mono text-center text-[#ffea00] uppercase tracking-widest mb-2 px-10 border-x border-[#ffea00]/30">Choose your move</div>
          <div className="flex gap-4 w-full justify-center">
            {MOVES.map((m) => (
              <button 
                key={m.id}
                onClick={() => setSelectedMove(m.id as Move)}
                disabled={gameState !== 'IDLE'}
                className={`relative group w-32 aspect-[3/4] flex flex-col items-center justify-center glass-panel rounded-xl transition-all ${
                  selectedMove === m.id 
                    ? `neon-border-${m.color} bg-${m.color === 'purple' ? 'neon-purple' : m.color === 'blue' ? 'neon-blue' : 'neon-green'}/10` 
                    : 'hover:border-white/30'
                } ${gameState !== 'IDLE' ? 'opacity-50 grayscale' : ''}`}
              >
                <div className={`p-4 rounded-lg glass-panel mb-4 group-hover:scale-110 transition-transform ${selectedMove === m.id ? 'bg-white/10' : ''}`}>
                  <m.icon className={`w-10 h-10 ${
                    selectedMove === m.id 
                      ? (m.color === 'purple' ? 'text-neon-purple' : m.color === 'blue' ? 'text-neon-blue' : 'text-neon-green') 
                      : 'text-gray-500'
                  }`} />
                </div>
                <span className={`text-[10px] font-mono tracking-[0.2em] font-medium ${selectedMove === m.id ? 'text-white' : 'text-gray-500'}`}>{m.label}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Betting Panel */}
        <section className="col-span-3 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-[10px] font-mono text-neon-blue uppercase mb-2">
            <Coins className="w-3 h-3" /> Place your bet
          </div>
          <div className="glass-panel p-6 rounded-lg relative overflow-hidden group">
            <div className="absolute top-2 left-2 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-gray-600" />
              <span className="text-[8px] font-mono text-gray-600 uppercase tracking-tighter">Bet Amount</span>
            </div>
            <div className="text-center my-4">
              <span className="text-5xl font-display font-bold text-neon-blue drop-shadow-[0_0_10px_rgba(0,240,255,0.3)]">
                ${betAmount.toLocaleString()}
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {(['MIN', '1/2', '2X', 'MAX'] as const).map((label) => (
                <button 
                  key={label}
                  onClick={() => {
                    if (label === 'MIN') adjustBet('MIN');
                    if (label === '1/2') adjustBet('HALF');
                    if (label === '2X') adjustBet('DOUBLE');
                    if (label === 'MAX') adjustBet('MAX');
                  }}
                  className="bg-white/5 border border-white/10 p-2 rounded text-[10px] font-mono text-gray-400 hover:text-white hover:border-white/30 transition-all"
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <button 
            onClick={handleBet}
            disabled={!selectedMove || gameState !== 'IDLE' || balance < betAmount}
            className={`w-full py-5 rounded-lg text-xl font-display italic font-black uppercase tracking-widest transition-all ${
              !selectedMove || gameState !== 'IDLE' || balance < betAmount
                ? 'bg-gray-800 text-gray-600 cursor-not-allowed border border-gray-700'
                : 'bg-neon-purple text-white hover:bg-neon-purple/90 shadow-[0_0_20px_#7b2ff7] active:scale-95'
            }`}
          >
            {gameState === 'PLAYING' ? 'SIMULATING...' : 'BET NOW'}
          </button>
        </section>
      </footer>
    </div>
  );
}

function MoveIcon({ move, className }: { move: Move, className?: string }) {
  if (move === 'ROCK') return <Hand className={className} />;
  if (move === 'PAPER') return <Square className={className} />;
  if (move === 'SCISSORS') return <ScissorsIcon className={className} />;
  return null;
}

