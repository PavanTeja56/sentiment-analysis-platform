import React from 'react';

export function MetricCard({ title, value, subtitle, color = 'from-slate-400 to-slate-600' }) {
  return (
    <div className="group relative overflow-hidden rounded-3xl p-6 bg-gradient-to-br from-white/80 to-white/40 backdrop-blur-xl border border-white/50 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-500 hover:border-white/70">
      {/* Gradient overlay */}
      <div 
        className={`absolute inset-0 bg-gradient-to-br ${color} opacity-10 group-hover:opacity-20 transition-opacity duration-500`}
        aria-hidden="true"
      />
      
      <div className="relative z-10">
        {/* Icon shimmer effect */}
        <div className="w-12 h-12 bg-gradient-to-r from-transparent via-white/30 to-transparent rounded-2xl mb-4 animate-pulse group-hover:animate-none transition-all duration-700" />
        
        <h3 className="text-sm font-semibold text-gray-600 uppercase tracking-wide mb-2 group-hover:text-gray-800 transition-colors">
          {title}
        </h3>
        
        <div className="text-3xl md:text-4xl font-black bg-gradient-to-r from-gray-900 via-gray-800 to-slate-900 bg-clip-text text-transparent mb-2 leading-tight">
          {value.toLocaleString()}
        </div>
        
        {subtitle && (
          <p className="text-xs font-medium text-gray-500 bg-gray-50/50 px-3 py-1 rounded-full inline-block backdrop-blur-sm">
            {subtitle}
          </p>
        )}
      </div>
      
      {/* Sparkle effect on hover */}
      <div className="absolute -top-2 -right-2 w-6 h-6 bg-gradient-to-r from-yellow-300 to-yellow-500 rounded-full opacity-0 group-hover:opacity-100 transition-all duration-500 scale-0 group-hover:scale-100" />
    </div>
  );
}
