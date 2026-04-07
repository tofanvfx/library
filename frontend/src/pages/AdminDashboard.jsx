import { useState, useEffect } from 'react';
import { BookOpen, Users, Clock, CheckCircle, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { adminAPI, requestsAPI } from '../api';
import toast from 'react-hot-toast';

const metricIcons = [BookOpen, Users, Clock, CheckCircle];
const metricColors = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-violet-500'];
const metricBgColors = ['bg-blue-50', 'bg-emerald-50', 'bg-amber-50', 'bg-violet-50'];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, reqRes] = await Promise.all([
          adminAPI.getDashboard(),
          requestsAPI.getAll({}),
        ]);
        setStats(statsRes.data);
        setRecentRequests(reqRes.data.slice(0, 8));
      } catch (err) {
        toast.error('Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApprove = async (id) => {
    try {
      await requestsAPI.approve(id);
      toast.success('Request approved!');
      setRecentRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'approved' } : r));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  const handleReject = async (id) => {
    try {
      await requestsAPI.reject(id);
      toast.success('Request rejected');
      setRecentRequests((prev) => prev.map((r) => r.id === id ? { ...r, status: 'rejected' } : r));
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="card p-5 animate-skeleton">
              <div className="h-10 w-10 bg-gray-200 rounded-xl mb-3" />
              <div className="h-6 bg-gray-200 rounded w-1/2 mb-1" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  const metrics = [
    { label: 'Total Books', value: stats?.total_books || 0 },
    { label: 'Total Users', value: stats?.total_users || 0 },
    { label: 'Pending Requests', value: stats?.active_requests || 0 },
    { label: 'Books Issued', value: stats?.books_issued || 0 },
  ];

  // Chart data
  const chartData = [
    { name: 'Books', value: stats?.total_books || 0 },
    { name: 'Users', value: stats?.total_users || 0 },
    { name: 'Pending', value: stats?.active_requests || 0 },
    { name: 'Issued', value: stats?.books_issued || 0 },
  ];

  const statusBadge = (status) => {
    const map = {
      pending: 'badge-warning',
      approved: 'badge-success',
      rejected: 'badge-danger',
      returned: 'badge-gray',
    };
    return map[status] || 'badge-gray';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-xl font-semibold text-gray-800">Admin Dashboard</h1>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((m, i) => {
          const Icon = metricIcons[i];
          return (
            <div key={m.label} className="card p-5 hover:shadow-md transition-shadow">
              <div className={`w-10 h-10 ${metricBgColors[i]} rounded-xl flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${metricColors[i].replace('bg-', 'text-')}`} />
              </div>
              <p className="text-2xl font-bold text-gray-800">{m.value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{m.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Chart */}
        <div className="card p-5 lg:col-span-2">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-4 h-4 text-primary" />
            <h2 className="font-medium text-sm text-gray-700">Overview</h2>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} barCategoryGap="30%">
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <YAxis tick={{ fontSize: 12, fill: '#94a3b8' }} />
              <Tooltip
                contentStyle={{
                  background: '#fff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="value" fill="#1E88E5" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Recent requests */}
        <div className="card p-5 lg:col-span-3">
          <h2 className="font-medium text-sm text-gray-700 mb-4">Recent Requests</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-2 font-medium">User</th>
                  <th className="pb-2 font-medium">Book</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Date</th>
                  <th className="pb-2 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {recentRequests.map((req) => (
                  <tr key={req.id} className="border-b border-gray-50 last:border-0">
                    <td className="py-2.5 text-gray-700 text-xs">
                      {req.user?.full_name || '—'}
                    </td>
                    <td className="py-2.5 text-gray-700 text-xs max-w-[150px] truncate">
                      {req.book?.title || '—'}
                    </td>
                    <td className="py-2.5">
                      <span className={`badge text-[10px] ${statusBadge(req.status)}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-2.5 text-gray-400 text-xs">
                      {new Date(req.requested_at).toLocaleDateString()}
                    </td>
                    <td className="py-2.5">
                      {req.status === 'pending' && (
                        <div className="flex gap-1">
                          <button
                            onClick={() => handleApprove(req.id)}
                            className="px-2 py-0.5 bg-success text-white text-[10px] rounded font-medium hover:opacity-90"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleReject(req.id)}
                            className="px-2 py-0.5 bg-danger text-white text-[10px] rounded font-medium hover:opacity-90"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
                {recentRequests.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-gray-400 text-xs">
                      No requests yet
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
