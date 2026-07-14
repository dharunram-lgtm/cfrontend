import React from 'react';

export default function AnalyticsCharts({ categoryStats = [], counters = {}, avgTime = 0 }) {
  // Map category code to theme colors
  const getColorByCategory = (category) => {
    switch (category) {
      case 'Roads': return 'bg-blue-500';
      case 'Garbage': return 'bg-amber-500';
      case 'Streetlight': return 'bg-yellow-500';
      case 'Water': return 'bg-cyan-500';
      case 'Drainage': return 'bg-indigo-500';
      case 'Other': return 'bg-slate-500';
      default: return 'bg-emerald-500';
    }
  };

  const getPercentage = (count) => {
    const total = counters.total || 1;
    return Math.round((count / total) * 100);
  };

  // Safe check if stats are available
  const hasCategoryStats = categoryStats && categoryStats.length > 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* 1. Counter Cards & KPI Stats */}
      <div className="card col-span-1 flex flex-col justify-between">
        <h3 className="text-sm font-mono text-slate-400 font-bold uppercase tracking-wider mb-4">Performance KPI</h3>
        <div>
          <div className="mb-4">
            <span className="text-4xl font-mono font-bold text-white">{avgTime}h</span>
            <p className="text-xs text-slate-400 mt-1">Average Resolution Time</p>
          </div>
          <div className="space-y-3 border-t border-slate-800 pt-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Total Reported</span>
              <span className="font-mono text-white font-semibold">{counters.total || 0}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Solved Complaints</span>
              <span className="font-mono text-accent font-semibold">
                {(counters.resolved || 0) + (counters.closed || 0)}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Resolution Rate</span>
              <span className="font-mono text-accent font-semibold">
                {counters.total ? Math.round((((counters.resolved || 0) + (counters.closed || 0)) / counters.total) * 100) : 0}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Custom Category Breakdown Bar Chart */}
      <div className="card col-span-1 lg:col-span-2">
        <h3 className="text-sm font-mono text-slate-400 font-bold uppercase tracking-wider mb-4">Complaints by Category</h3>
        <div className="space-y-4">
          {hasCategoryStats ? (
            categoryStats.map((item) => (
              <div key={item._id} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-200">{item._id}</span>
                  <span className="text-slate-400 font-mono">
                    {item.count} complaints ({getPercentage(item.count)}%)
                  </span>
                </div>
                {/* Horizontal Bar Chart Container */}
                <div className="w-full bg-slate-900 rounded-full h-2.5 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-505 ${getColorByCategory(item._id)}`} 
                    style={{ width: `${getPercentage(item.count)}%` }} 
                  />
                </div>
              </div>
            ))
          ) : (
            <div className="h-full flex items-center justify-center py-6 text-xs text-slate-500">
              No categories mapped yet
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
