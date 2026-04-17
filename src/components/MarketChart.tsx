import React from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { PricePoint } from '../lib/data';
import { TradeSetup } from '../lib/gemini';

interface MarketChartProps {
  data: PricePoint[];
  setup?: TradeSetup | null;
}

export const MarketChart: React.FC<MarketChartProps> = ({ data, setup }) => {
  const minPrice = Math.min(...data.map(d => d.low)) * 0.995;
  const maxPrice = Math.max(...data.map(d => d.high)) * 1.005;

  return (
    <div className="w-full h-[400px] chart-container rounded-xl border border-zinc-800 p-4">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#18181b" vertical={false} />
          <XAxis 
            dataKey="time" 
            hide 
          />
          <YAxis 
            domain={[minPrice, maxPrice]} 
            orientation="right"
            tick={{ fill: '#71717a', fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            tickFormatter={(val) => val.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#09090b', border: '1px solid #27272a', borderRadius: '8px' }}
            itemStyle={{ color: '#fafafa' }}
            labelStyle={{ display: 'none' }}
          />
          <Area 
            type="monotone" 
            dataKey="price" 
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorPrice)" 
            strokeWidth={2}
            animationDuration={1000}
          />
          
          {setup && (
            <>
              <ReferenceLine 
                y={setup.entry} 
                stroke="#fafafa" 
                strokeDasharray="3 3" 
                label={{ position: 'left', value: 'ENTRY', fill: '#fafafa', fontSize: 10 }} 
              />
              <ReferenceLine 
                y={setup.tp} 
                stroke="#22c55e" 
                strokeDasharray="3 3" 
                label={{ position: 'left', value: 'TP', fill: '#22c55e', fontSize: 10 }} 
              />
              <ReferenceLine 
                y={setup.sl} 
                stroke="#ef4444" 
                strokeDasharray="3 3" 
                label={{ position: 'left', value: 'SL', fill: '#ef4444', fontSize: 10 }} 
              />
            </>
          )}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
