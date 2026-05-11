import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { analyzeTrends } from '../services/gemini';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Loader2, TrendingUp } from 'lucide-react';
import clsx from 'clsx';

export const Trends = () => {
  const { state, dispatch } = useApp();
  const { posts, trends } = state;
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchTrends = async () => {
      if (posts.length === 0) return;
      
      setIsLoading(true);
      try {
        // In a real app, we would send post content to Gemini to analyze.
        // For this demo, we'll just use the mock trends or simulate analysis if needed.
        // But let's try to actually call the service if we have posts.
        const postContents = posts.map(p => p.content);
        const newTrends = await analyzeTrends(postContents);
        
        if (newTrends.length > 0) {
          dispatch({ type: 'SET_TRENDS', payload: newTrends });
        }
      } catch (error) {
        console.error("Failed to fetch trends", error);
      } finally {
        setIsLoading(false);
      }
    };

    // Only fetch if we have posts and no trends, or periodically?
    // Let's fetch on mount if we have posts.
    if (trends.length === 0 && posts.length > 0) {
      fetchTrends();
    }
  }, [posts, dispatch, trends.length]);

  const sentimentColor = (score: number) => {
    if (score > 0.3) return '#22c55e'; // green-500
    if (score < -0.3) return '#ef4444'; // red-500
    return '#9ca3af'; // gray-400
  };

  return (
    <div className="space-y-8">
      <div className="bg-surface p-6 rounded-xl shadow-sm border border-border transition-colors duration-300">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-text flex items-center gap-2">
            <TrendingUp className="text-primary" />
            Current Trends
          </h2>
          {isLoading && <Loader2 className="animate-spin text-text/40" />}
        </div>

        <div className="h-[300px] w-full">
          {trends.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trends} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis type="number" hide />
                <YAxis dataKey="topic" type="category" width={100} tick={{ fontSize: 12, fill: state.darkMode ? '#E2E8F0' : '#1E293B' }} />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ 
                    borderRadius: '8px', 
                    border: 'none', 
                    boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                    backgroundColor: state.darkMode ? '#1E293B' : '#ffffff',
                    color: state.darkMode ? '#E2E8F0' : '#1E293B'
                  }}
                  itemStyle={{ color: state.darkMode ? '#E2E8F0' : '#1E293B' }}
                />
                <Bar dataKey="volume" radius={[0, 4, 4, 0]} barSize={32}>
                  {trends.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={sentimentColor(entry.sentimentScore)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-text/40 italic">
              Insufficient data for visualization
            </div>
          )}
        </div>
        
        <div className="mt-4 flex items-center justify-center gap-6 text-sm text-text/60">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
            <span>Positive</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-400"></div>
            <span>Neutral</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <span>Negative</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {trends.map((trend, i) => (
          <div key={i} className="bg-surface p-6 rounded-xl shadow-sm border border-border hover:shadow-md transition-all duration-300">
            <h3 className="font-semibold text-text mb-2">{trend.topic}</h3>
            <div className="flex items-center justify-between text-sm">
              <span className="text-text/60">Volume</span>
              <span className="font-medium text-text">{trend.volume} posts</span>
            </div>
            <div className="mt-4">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-text/60">Sentiment</span>
                <span className={clsx(
                  "font-medium",
                  trend.sentimentScore > 0.3 ? "text-green-600" : 
                  trend.sentimentScore < -0.3 ? "text-red-600" : "text-text/60"
                )}>
                  {Math.round(trend.sentimentScore * 100)}%
                </span>
              </div>
              <div className="h-2 bg-background rounded-full overflow-hidden">
                <div 
                  className={clsx(
                    "h-full rounded-full transition-all duration-500",
                    trend.sentimentScore > 0.3 ? "bg-green-500" : 
                    trend.sentimentScore < -0.3 ? "bg-red-500" : "bg-gray-400"
                  )}
                  style={{ width: `${Math.abs(trend.sentimentScore * 100)}%` }}
                />
              </div>
            </div>
          </div>
        ))}
        {trends.length === 0 && !isLoading && (
          <div className="col-span-full text-center py-12 bg-surface rounded-xl border border-border">
            <p className="text-text/40">No trends detected yet. Start posting to see analysis!</p>
          </div>
        )}
      </div>
    </div>
  );
};
