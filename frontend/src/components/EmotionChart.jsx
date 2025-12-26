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

const EMOTION_COLORS = {
  joy: 'url(#joyGradient)',
  neutral: 'url(#neutralGradient)',
  anger: 'url(#angerGradient)',
  sadness: 'url(#sadnessGradient)',
  fear: 'url(#fearGradient)',
};

export function EmotionChart({ data }) {
  const chartData = (data || []).map((item) => ({
    name: item.emotion,
    count: item.count,
    emotion: item.emotion,
  }));

  return (
    <div className="w-full h-[400px] md:h-[450px]">
      <ResponsiveContainer>
        <BarChart 
          data={chartData} 
          margin={{ top: 20, right: 30, bottom: 20, left: 0 }}
          className="text-gray-900"
        >
          {/* Animated gradient definitions */}
          <defs>
            <linearGradient id="joyGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FCD34D" />
              <stop offset="50%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="neutralGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="50%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="angerGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F87171" />
              <stop offset="50%" stopColor="#EF4444" />
              <stop offset="100%" stopColor="#DC2626" />
            </linearGradient>
            <linearGradient id="sadnessGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#6EE7B7" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
            <linearGradient id="fearGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#F3E8FF" />
              <stop offset="50%" stopColor="#D8B4FE" />
              <stop offset="100%" stopColor="#A78BFA" />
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
              fontWeight: 600,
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
              fontWeight: 500 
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
            itemStyle={{ fontWeight: 500 }}
          />
          
          <Bar 
            dataKey="count"
            radius={[8, 8, 0, 0]}
            barSize={48}
            maxBarSize={64}
          >
            {chartData.map((entry, index) => (
              <Cell 
                key={`cell-${index}`} 
                fill={EMOTION_COLORS[entry.emotion] || '#E5E7EB'}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
