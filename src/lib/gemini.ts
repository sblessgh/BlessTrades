import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface TradeSetup {
  entry: number;
  sl: number;
  tp: number;
  reasoning: string;
  confidence: number;
  trend: 'bullish' | 'bearish' | 'neutral';
  timeframe: string;
}

export async function analyzeMarket(asset: string, priceData: any[]): Promise<TradeSetup> {
  const prompt = `
    You are an expert institutional trader with 15 years of experience in technical analysis and algorithmic trading.
    Analyze the following price data for ${asset} and provide a high-probability trade setup.
    
    Use your internal search tool to find the LATEST news, sentiment, and macroeconomic factors affecting ${asset} right now.
    
    Data (last 30 periods):
    ${JSON.stringify(priceData.slice(-30))}
    
    Your goal is to find a setup with a 1:5 Risk-to-Reward (RR) ratio.
    
    Provide the response in JSON format with the following structure:
    {
      "entry": number,
      "sl": number,
      "tp": number,
      "reasoning": "detailed explanation of the technical analysis AND how current news/events influenced this decision",
      "confidence": number (0-100),
      "trend": "bullish" | "bearish" | "neutral",
      "timeframe": "string (e.g. 1H, 4H, Daily)"
    }
    
    Ensure the RR is exactly 1:5.
    If trend is bullish: (TP - Entry) / (Entry - SL) = 5
    If trend is bearish: (Entry - TP) / (SL - Entry) = 5
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          entry: { type: Type.NUMBER },
          sl: { type: Type.NUMBER },
          tp: { type: Type.NUMBER },
          reasoning: { type: Type.STRING },
          confidence: { type: Type.NUMBER },
          trend: { type: Type.STRING, enum: ["bullish", "bearish", "neutral"] },
          timeframe: { type: Type.STRING },
        },
        required: ["entry", "sl", "tp", "reasoning", "confidence", "trend", "timeframe"],
      },
    },
  });

  return JSON.parse(response.text);
}
