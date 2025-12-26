import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';

const SENTIMENT_COLORS = {
  positive: 'url(#positiveGradient)',
  neutral: 'url(#neutralGradient)',
  negative: 'url(#negativeGradient)',
};

export function SentimentChart({ data }) {
  const chartData = (data || []).map((item) => ({
    name: item.sentimentLabel,
    count: item.count,
    sentiment: item.sentimentLabel,
  }));

  return (
    <div className="w-full h-[400px] md:h-[450px]">
      <ResponsiveContainer>
        <BarChart 
          data={chartData} 
          margin={{ top: 20, right: 30, bottom: 20, left: 0 }}
          className="text-gray-900"
        >
          {/* Sentiment gradient definitions */}
          <defs>
            <linearGradient id="positiveGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#10B981" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id="neutralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#6B7280" />
              <stop offset="50%" stopColor="#4B5563" />
              <stop offset="100%" stopColor="#374151" />
            </linearGradient>
            <linearGradient id="negativeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#EF4444" />
              <stop offset="50%" stopColor="#DC2626" />
              <stop offset="100%" stopColor="#B91C1C" />
            </linearGradient>
          </defs>

          <CartesianGrid 
            strokeDasharray="4 4" 
            stroke="rgba(255,255,255,0.3)"
            vertical={false}
          />
          
          <XAxis 
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{ 
              fill: '#6B7280', 
              fontSize: 14, 
              fontWeight: 700,
              textAnchor: 'end'
            }}
            tickMargin={16}
          />
          
          <YAxis 
            axisLine={false}
            tickLine={false}
            tickMargin={12}
            tick={{ 
              fill: '#6B7280', 
              fontSize: 12, 
              fontWeight: 600 
            }}
            allowDecimals={false}
          />
          
          <Tooltip 
            contentStyle={{
              backgroundColor: 'rgba(255,255,255,0.95)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '16px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)'
            }}
            labelStyle={{ fontWeight: 'bold', color: '#1F2937' }}
            itemStyle={{ fontWeight: 600 }}
          />
          
          <Bar 
            dataKey="count"
            radius={[12, 12, 0, 0]}
            barSize={56}
            maxBarSize={72}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={SENTIMENT_COLORS[entry.sentiment] || '#E5E7EB'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
