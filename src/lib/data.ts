export interface PricePoint {
  time: string;
  price: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export async function fetchBinanceData(symbol: string, basePrice: number = 3500, interval: string = '1h'): Promise<PricePoint[]> {
  try {
    const response = await fetch(`https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=100`);
    if (!response.ok) throw new Error('Failed to fetch from Binance');
    const data = await response.json();
    
    return data.map((d: any) => ({
      time: new Date(d[0]).toISOString(),
      open: parseFloat(d[1]),
      high: parseFloat(d[2]),
      low: parseFloat(d[3]),
      close: parseFloat(d[4]),
      price: parseFloat(d[4]),
      volume: parseFloat(d[5])
    }));
  } catch (error) {
    console.error(`Error fetching Binance data for ${symbol}:`, error);
    return generateMockData(basePrice);
  }
}

export function generateMockData(basePrice: number, points: number = 100): PricePoint[] {
  const data: PricePoint[] = [];
  let currentPrice = basePrice;
  const now = new Date();

  for (let i = 0; i < points; i++) {
    const time = new Date(now.getTime() - (points - i) * 3600000).toISOString();
    const volatility = currentPrice * 0.02;
    const change = (Math.random() - 0.5) * volatility;
    
    const open = currentPrice;
    const close = currentPrice + change;
    const high = Math.max(open, close) + Math.random() * (volatility * 0.5);
    const low = Math.min(open, close) - Math.random() * (volatility * 0.5);
    
    data.push({
      time,
      price: close,
      open,
      high,
      low,
      close,
      volume: Math.floor(Math.random() * 1000000)
    });
    
    currentPrice = close;
  }

  return data;
}

export const ASSETS = [
  { id: 'BTCUSDT', name: 'Bitcoin', basePrice: 65000 },
  { id: 'ETHUSDT', name: 'Ethereum', basePrice: 3500 },
  { id: 'PAXGUSDT', name: 'Gold (PAXG)', basePrice: 2350 },
  { id: 'XAGUSDT', name: 'Silver', basePrice: 28 },
  { id: 'SOLUSDT', name: 'Solana', basePrice: 140 },
  { id: 'BNBUSDT', name: 'Binance Coin', basePrice: 600 },
  { id: 'ADAUSDT', name: 'Cardano', basePrice: 0.45 },
];
