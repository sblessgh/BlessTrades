import { useState, useEffect, useCallback } from 'react';
import { MarketChart } from './components/MarketChart';
import { AnalysisPanel } from './components/AnalysisPanel';
import { fetchBinanceData, ASSETS, PricePoint } from './lib/data';
import { analyzeMarket, TradeSetup } from './lib/gemini';
import { 
  BarChart3, 
  Cpu, 
  RefreshCcw, 
  History, 
  Settings, 
  Bell,
  Search,
  ChevronDown,
  Activity
} from 'lucide-react';
import { cn } from './lib/utils';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [selectedAsset, setSelectedAsset] = useState(ASSETS[0]);
  const [marketData, setMarketData] = useState<PricePoint[]>([]);
  const [tradeSetup, setTradeSetup] = useState<TradeSetup | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [history, setHistory] = useState<(TradeSetup & { asset: string, id: string })[]>([]);

  const refreshData = useCallback(async () => {
    setIsLoadingData(true);
    try {
      const data = await fetchBinanceData(selectedAsset.id, selectedAsset.basePrice);
      setMarketData(data);
      setTradeSetup(null);
    } catch (error) {
      console.error("Failed to load market data:", error);
    } finally {
      setIsLoadingData(false);
    }
  }, [selectedAsset]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    try {
      const result = await analyzeMarket(selectedAsset.id, marketData);
      setTradeSetup(result);
      setHistory(prev => [{ ...result, asset: selectedAsset.id, id: Math.random().toString(36).substr(2, 9) }, ...prev].slice(0, 10));
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-zinc-100 selection:bg-blue-500/30">
      {/* Navigation */}
      <nav className="border-bottom border-zinc-800 bg-[#09090b]/80 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tighter">ALPHATRADE <span className="text-blue-500">AI</span></span>
            </div>
            
            <div className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-400">
              <a href="#" className="text-white">Dashboard</a>
              <a href="#" className="hover:text-white transition-colors">Markets</a>
              <a href="#" className="hover:text-white transition-colors">Portfolio</a>
              <a href="#" className="hover:text-white transition-colors">AI Strategies</a>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden lg:block">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input 
                type="text" 
                placeholder="Search assets..." 
                className="bg-zinc-900 border border-zinc-800 rounded-lg py-1.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 w-64"
              />
            </div>
            <button className="p-2 text-zinc-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
            </button>
            <button className="p-2 text-zinc-400 hover:text-white transition-colors">
              <Settings className="w-5 h-5" />
            </button>
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 border border-white/10" />
          </div>
        </div>
      </nav>

      <main className="max-w-[1600px] mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Market List & History */}
          <div className="lg:col-span-3 space-y-8">
            <div className="space-y-4">
              <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <BarChart3 className="w-3 h-3" />
                Watchlist
              </h2>
              <div className="space-y-1">
                {ASSETS.map((asset) => (
                  <button
                    key={asset.id}
                    onClick={() => setSelectedAsset(asset)}
                    className={cn(
                      "w-full flex items-center justify-between p-3 rounded-lg transition-all text-left group",
                      selectedAsset.id === asset.id 
                        ? "bg-blue-600/10 border border-blue-500/20 text-white" 
                        : "hover:bg-zinc-900 border border-transparent text-zinc-400"
                    )}
                  >
                    <div className="flex flex-col">
                      <span className="font-bold text-sm">{asset.id}</span>
                      <span className="text-[10px] opacity-60">{asset.name}</span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-mono">${asset.basePrice.toLocaleString()}</div>
                      <div className="text-[10px] text-green-500 font-mono">+1.24%</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <History className="w-3 h-3" />
                Prediction History
              </h2>
              <div className="space-y-3">
                <AnimatePresence mode="popLayout">
                  {history.length === 0 ? (
                    <p className="text-zinc-600 text-xs italic p-4 text-center border border-dashed border-zinc-800 rounded-lg">No predictions yet</p>
                  ) : (
                    history.map((item) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="p-3 rounded-lg bg-zinc-900/50 border border-zinc-800 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-zinc-300">{item.asset}</span>
                          <span className={cn(
                            "text-[10px] font-mono px-1.5 py-0.5 rounded",
                            item.trend === 'bullish' ? "bg-green-500/10 text-green-500" : "bg-red-500/10 text-red-500"
                          )}>
                            {item.trend.toUpperCase()}
                          </span>
                        </div>
                        <div className="flex justify-between text-[10px] font-mono text-zinc-500">
                          <span>Entry: {item.entry.toFixed(2)}</span>
                          <span>TP: {item.tp.toFixed(2)}</span>
                        </div>
                      </motion.div>
                    ))
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {/* Main Content: Chart & Analysis */}
          <div className="lg:col-span-9 space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-4xl font-bold tracking-tight">{selectedAsset.id}</h1>
                  <div className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-400 text-[10px] font-mono">
                    REAL-TIME FEED
                  </div>
                </div>
                <div className="flex items-center gap-4 text-zinc-400 text-sm">
                  <span className="flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-green-500" />
                    Market Open
                  </span>
                  <span className="text-zinc-600">|</span>
                  <span>Vol: {(marketData[marketData.length-1]?.volume / 1000).toFixed(1)}K</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button 
                  onClick={refreshData}
                  disabled={isLoadingData}
                  className={cn(
                    "p-3 rounded-xl border border-zinc-800 hover:bg-zinc-900 transition-colors text-zinc-400",
                    isLoadingData && "animate-spin"
                  )}
                  title="Refresh Market Data"
                >
                  <RefreshCcw className="w-5 h-5" />
                </button>
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || isLoadingData}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 rounded-xl font-bold transition-all",
                    (isAnalyzing || isLoadingData)
                      ? "bg-zinc-800 text-zinc-500 cursor-not-allowed" 
                      : "bg-blue-600 hover:bg-blue-500 text-white shadow-lg shadow-blue-600/20 active:scale-95"
                  )}
                >
                  <Cpu className={cn("w-5 h-5", isAnalyzing && "animate-pulse")} />
                  {isAnalyzing ? "RUNNING AI MODELS..." : "ANALYZE TRADE SETUP"}
                </button>
              </div>
            </div>

            <div className="relative">
              {isLoadingData && (
                <div className="absolute inset-0 z-10 bg-black/40 backdrop-blur-[2px] rounded-xl flex items-center justify-center">
                  <div className="flex flex-col items-center gap-2">
                    <RefreshCcw className="w-8 h-8 text-blue-500 animate-spin" />
                    <span className="text-xs font-mono text-blue-400">FETCHING LIVE DATA...</span>
                  </div>
                </div>
              )}
              <MarketChart data={marketData} setup={tradeSetup} />
            </div>
            
            <div className="space-y-4">
              <h2 className="text-xs font-mono text-zinc-500 uppercase tracking-widest flex items-center gap-2">
                <Cpu className="w-3 h-3" />
                AI Analysis Engine (15Y Experience Model)
              </h2>
              <AnalysisPanel setup={tradeSetup} loading={isAnalyzing} />
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: 'RSI (14)', value: '54.2', status: 'Neutral' },
                { label: 'MACD', value: '0.0042', status: 'Bullish' },
                { label: 'ATR', value: '142.5', status: 'High Vol' },
                { label: 'BB Width', value: '2.4%', status: 'Squeeze' },
              ].map((stat, i) => (
                <div key={i} className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/20">
                  <div className="text-[10px] font-mono text-zinc-500 uppercase mb-1">{stat.label}</div>
                  <div className="flex items-end justify-between">
                    <div className="text-xl font-bold">{stat.value}</div>
                    <div className="text-[10px] font-mono text-blue-500">{stat.status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-800 py-8 mt-12">
        <div className="max-w-[1600px] mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-zinc-500 text-xs font-mono">
          <p>© 2026 ALPHATRADE AI SYSTEMS. ALL RIGHTS RESERVED.</p>
          <div className="flex items-center gap-6">
            <a href="#" className="hover:text-white transition-colors">Risk Disclosure</a>
            <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
