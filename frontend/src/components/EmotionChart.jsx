import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

export function EmotionChart({ data }) {
  const chartData = (data || []).map((item) => ({
    name: item.emotion,
    value: item.count,
  }));

  return (
    <div className="w-full h-[400px] md:h-[450px]">
      <ResponsiveContainer>
        <LineChart
          data={chartData}
          margin={{ top: 20, right: 40, bottom: 20, left: 0 }}
          className="text-gray-900"
        >
          <CartesianGrid
            strokeDasharray="4 4"
            stroke="rgba(148,163,184,0.3)"
          />
          <XAxis
            dataKey="name"
            axisLine={false}
            tickLine={false}
            tick={{
              fill: '#6B7280',
              fontSize: 14,
              fontWeight: 600,
              textAnchor: 'end',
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
              fontWeight: 500,
            }}
            allowDecimals={false}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: 'rgba(255,255,255,0.95)',
              border: '1px solid rgba(255,255,255,0.3)',
              borderRadius: '16px',
              backdropFilter: 'blur(20px)',
              boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)',
            }}
            labelStyle={{ fontWeight: 'bold', color: '#1F2937' }}
            itemStyle={{ fontWeight: 500 }}
          />
          <Line
            type="monotone"
            dataKey="value"
            stroke="#3B82F6"
            strokeWidth={3}
            dot={{ r: 6, strokeWidth: 2, stroke: '#3B82F6', fill: '#fff' }}
            activeDot={{ r: 8 }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
