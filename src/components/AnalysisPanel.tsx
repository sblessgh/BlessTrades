import React from 'react';
import { TradeSetup } from '../lib/gemini';
import { TrendingUp, TrendingDown, AlertCircle, CheckCircle2, Target, ShieldAlert, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '../lib/utils';

interface AnalysisPanelProps {
  setup: TradeSetup | null;
  loading: boolean;
}

export const AnalysisPanel: React.FC<AnalysisPanelProps> = ({ setup, loading }) => {
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4 border border-zinc-800 rounded-xl bg-zinc-900/50">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <TrendingUp className="w-12 h-12 text-blue-500 opacity-50" />
        </motion.div>
        <p className="text-zinc-400 font-mono text-sm animate-pulse">AI ANALYZING MARKET PATTERNS...</p>
      </div>
    );
  }

  if (!setup) {
    return (
      <div className="flex flex-col items-center justify-center p-12 space-y-4 border border-zinc-800 rounded-xl bg-zinc-900/50">
        <AlertCircle className="w-12 h-12 text-zinc-700" />
        <p className="text-zinc-500 font-mono text-sm">SELECT ASSET AND RUN ANALYSIS</p>
      </div>
    );
  }

  const isBullish = setup.trend === 'bullish';

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 space-y-1">
          <div className="flex items-center gap-2 text-zinc-500 text-xs font-mono uppercase tracking-wider">
            <ArrowRight className="w-3 h-3" />
            Entry Price
          </div>
          <div className="text-2xl font-mono font-bold text-white">
            {setup.entry.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
        
        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 space-y-1">
          <div className="flex items-center gap-2 text-zinc-500 text-xs font-mono uppercase tracking-wider">
            <Target className="w-3 h-3 text-green-500" />
            Take Profit
          </div>
          <div className="text-2xl font-mono font-bold text-green-500">
            {setup.tp.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>

        <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/30 space-y-1">
          <div className="flex items-center gap-2 text-zinc-500 text-xs font-mono uppercase tracking-wider">
            <ShieldAlert className="w-3 h-3 text-red-500" />
            Stop Loss
          </div>
          <div className="text-2xl font-mono font-bold text-red-500">
            {setup.sl.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </div>
        </div>
      </div>

      <div className="p-6 rounded-xl border border-zinc-800 bg-zinc-900/50 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn(
              "p-2 rounded-lg",
              isBullish ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
            )}>
              {isBullish ? <TrendingUp className="w-5 h-5" /> : <TrendingDown className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-bold text-white uppercase tracking-tight">
                {setup.trend} Setup Detected
              </h3>
              <p className="text-zinc-500 text-xs font-mono">
                Confidence: {setup.confidence}% | RR Ratio: 1:5
              </p>
            </div>
          </div>
          <div className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-500 text-[10px] font-mono border border-blue-500/20">
            {setup.timeframe} TIMEFRAME
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-zinc-400 text-xs font-mono uppercase tracking-widest flex items-center gap-2">
            <CheckCircle2 className="w-3 h-3" />
            AI Reasoning
          </h4>
          <p className="text-zinc-300 text-sm leading-relaxed font-sans italic">
            "{setup.reasoning}"
          </p>
        </div>
      </div>
    </motion.div>
  );
};
