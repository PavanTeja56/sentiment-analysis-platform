import React, { useEffect, useState } from 'react';
import { fetchPosts, fetchStatsSummary, connectWebSocket } from '../services/api';
import { MetricCard } from '../components/MetricCard';
import { SentimentChart } from '../components/SentimentChart';
import { EmotionChart } from '../components/EmotionChart';

export function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [stats, setStats] = useState(null);
  const [wsStatus, setWsStatus] = useState('disconnected');

  useEffect(() => {
    async function loadInitial() {
      try {
        const statsData = await fetchStatsSummary();
        setStats(statsData);

        const postsData = await fetchPosts(1, 10);
        setPosts(postsData.items);
        setPagination(postsData.pagination);
      } catch (err) {
        console.error('Dashboard load error', err);
      }
    }

    loadInitial();

    const ws = connectWebSocket((msg) => {
      if (msg.type === 'connected') {
        setWsStatus('connected');
      } else if (msg.type === 'alert') {
        console.log('Alert from WS', msg);
      } else if (msg.type === 'new_post') {
        // later: prepend to posts
      } else if (msg.type === 'metrics_update') {
        // later: update stats
      }
    });

    return () => ws.close();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-6 md:p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 to-slate-700 bg-clip-text text-transparent mb-2">
          Sentiment Dashboard
        </h1>
        <div className="flex items-center gap-3 text-sm">
          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
            wsStatus === 'connected' 
              ? 'bg-emerald-100 text-emerald-800' 
              : 'bg-gray-100 text-gray-600'
          }`}>
            WebSocket: {wsStatus}
          </span>
        </div>
      </div>

      {stats && (
        <>
          {/* Metrics Grid */}
          <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6 mb-12">
            <MetricCard title="Total posts" value={stats.totalPosts} />
            <MetricCard
              title="Negative"
              value={stats.sentiments.find((s) => s.sentimentLabel === 'negative')?.count ?? 0}
              subtitle="Sentiment count"
              color="bg-gradient-to-r from-red-400 to-red-600"
            />
            <MetricCard
              title="Neutral"
              value={stats.sentiments.find((s) => s.sentimentLabel === 'neutral')?.count ?? 0}
              subtitle="Sentiment count"
              color="bg-gradient-to-r from-gray-400 to-gray-500"
            />
            <MetricCard
              title="Positive"
              value={stats.sentiments.find((s) => s.sentimentLabel === 'positive')?.count ?? 0}
              subtitle="Sentiment count"
              color="bg-gradient-to-r from-emerald-400 to-emerald-600"
            />
            <MetricCard
              title="Neutral emotion"
              value={stats.emotions.find((e) => e.emotion === 'neutral')?.count ?? 0}
              subtitle="Emotion count"
              color="bg-gradient-to-r from-blue-400 to-blue-500"
            />
            <MetricCard
              title="Joy"
              value={stats.emotions.find((e) => e.emotion === 'joy')?.count ?? 0}
              subtitle="Emotion count"
              color="bg-gradient-to-r from-yellow-400 to-amber-500"
            />
          </section>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            <section className="bg-white/70 backdrop-blur-xl rounded-2xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-3 h-3 bg-gradient-to-r from-red-400 to-emerald-500 rounded-full"></div>
                Sentiment Distribution
              </h2>
              <SentimentChart data={stats.sentiments} />
            </section>

            <section className="bg-white/70 backdrop-blur-xl rounded-2xl p-8 shadow-xl border border-white/50 hover:shadow-2xl transition-all duration-500">
              <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                <div className="w-3 h-3 bg-gradient-to-r from-yellow-400 to-blue-500 rounded-full"></div>
                Emotion Distribution
              </h2>
              <EmotionChart data={stats.emotions} />
            </section>
          </div>
        </>
      )}

      {/* Recent Posts Table */}
      <section className="bg-white/70 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden">
        <div className="p-8 border-b border-gray-100">
          <h2 className="text-3xl font-bold text-gray-900 mb-2 flex items-center gap-3">
            Recent Posts
            <span className="text-sm bg-blue-100 text-blue-800 px-3 py-1 rounded-full font-medium">
              Page {pagination?.page || 1} of {pagination?.totalPages || 1}
            </span>
          </h2>
        </div>
        
        {!posts.length ? (
          <div className="p-12 text-center">
            <div className="animate-pulse bg-gray-200 h-12 w-48 mx-auto rounded-lg mb-4"></div>
            <p className="text-gray-500 text-lg">Loading recent posts...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gradient-to-r from-slate-50 to-slate-100 border-b-2 border-gray-100">
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Time</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Author</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Content</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Sentiment</th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Emotion</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {posts.map((p) => (
                  <tr key={p.postId} className="hover:bg-gray-50/50 transition-colors duration-200">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                      {/* {new Date(p.createdAt).toLocaleString()} */}
                      {new Date(p.createdAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="px-3 py-1 bg-blue-100 text-blue-800 text-xs font-medium rounded-full">
                        {p.source}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-semibold text-gray-900">
                      {p.author}
                    </td>
                    <td className="px-6 py-4 max-w-md">
                      <div className="text-sm text-gray-900 line-clamp-2">{p.content}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        p.sentimentLabel === 'positive' ? 'bg-emerald-100 text-emerald-800' :
                        p.sentimentLabel === 'negative' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {p.sentimentLabel}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        p.emotion === 'joy' ? 'bg-yellow-100 text-yellow-800' :
                        p.emotion === 'neutral' ? 'bg-blue-100 text-blue-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {p.emotion}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
