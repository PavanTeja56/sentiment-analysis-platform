import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Cell,
  Legend,
} from 'recharts';

const SENTIMENT_COLORS = {
  positive: '#10B981',
  neutral: '#6B7280',
  negative: '#EF4444',
};

export function SentimentChart({ data }) {
  const chartData = (data || []).map((item) => ({
    name: item.sentimentLabel,
    value: item.count,
    sentiment: item.sentimentLabel,
  }));

  return (
    <div className="w-full h-[400px] md:h-[450px]">
      <ResponsiveContainer>
        <PieChart>
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255,255,255,0.95)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '16px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            }}
            labelStyle={{ fontWeight: 'bold', color: '#1F2937' }}
            itemStyle={{ fontWeight: 600 }}
          />
          <Legend />
          <Pie
            data={chartData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={70}
            outerRadius={150}
            paddingAngle={3}
            label
          >
            {chartData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={SENTIMENT_COLORS[entry.sentiment] || '#E5E7EB'}
              />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
