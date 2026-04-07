import { useState, useEffect } from 'react';
import { FileText, Clock, CheckCircle, RotateCcw, XCircle } from 'lucide-react';
import { requestsAPI } from '../api';
import toast from 'react-hot-toast';

const STATUS_TABS = [
  { key: '', label: 'All', icon: FileText },
  { key: 'pending', label: 'Pending', icon: Clock },
  { key: 'approved', label: 'Issued', icon: CheckCircle },
  { key: 'returned', label: 'History', icon: RotateCcw },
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

export default function MyRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('');

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await requestsAPI.getMy(activeTab || undefined);
      setRequests(res.data);
    } catch (err) {
      toast.error('Failed to load requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [activeTab]);

  const handleCancel = async (id) => {
    try {
      await requestsAPI.cancel(id);
      toast.success('Request cancelled');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to cancel');
    }
  };

  const handleReturn = async (id) => {
    try {
      await requestsAPI.returnBook(id);
      toast.success('Book returned!');
      fetchRequests();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Failed to return');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-xl font-semibold text-gray-800">My Requests</h1>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 p-1 rounded-lg w-fit">
        {STATUS_TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-md transition-all ${
              activeTab === tab.key
                ? 'bg-white text-gray-800 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <tab.icon className="w-3.5 h-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Requests list */}
      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card p-4 animate-skeleton">
              <div className="flex gap-4">
                <div className="w-16 h-20 bg-gray-200 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-3 bg-gray-100 rounded w-1/4" />
                  <div className="h-3 bg-gray-100 rounded w-1/5" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : requests.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-400 text-sm">No requests found</p>
        </div>
      ) : (
        <div className="space-y-3">
          {requests.map((req) => (
            <div key={req.id} className="card p-4 hover:shadow-md transition-shadow">
              <div className="flex gap-4">
                {/* Book cover thumbnail */}
                <img
                  src={req.book?.cover_url}
                  alt={req.book?.title}
                  className="w-16 h-20 object-cover rounded-lg bg-gray-100"
                  onError={(e) => { e.target.src = 'https://placehold.co/100x150/e2e8f0/94a3b8?text=Book'; }}
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-medium text-sm text-gray-800 truncate">
                        {req.book?.title || 'Unknown Book'}
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {req.book?.author || 'Unknown Author'}
                      </p>
                    </div>
                    <span className={`badge text-[11px] shrink-0 ${statusBadge(req.status)}`}>
                      {req.status}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs text-gray-400">
                    <span>Requested: {new Date(req.requested_at).toLocaleDateString()}</span>
                    {req.due_date && (
                      <span>Due: {new Date(req.due_date).toLocaleDateString()}</span>
                    )}
                    {req.returned_at && (
                      <span>Returned: {new Date(req.returned_at).toLocaleDateString()}</span>
                    )}
                  </div>

                  {req.admin_note && (
                    <p className="mt-2 text-xs text-gray-500 bg-gray-50 rounded px-2 py-1">
                      Note: {req.admin_note}
                    </p>
                  )}

                  {/* Actions */}
                  <div className="flex gap-2 mt-3">
                    {req.status === 'pending' && (
                      <button
                        onClick={() => handleCancel(req.id)}
                        className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-red-600 bg-red-50 rounded-md hover:bg-red-100 transition-colors"
                      >
                        <XCircle className="w-3 h-3" />
                        Cancel
                      </button>
                    )}
                    {req.status === 'approved' && (
                      <button
                        onClick={() => handleReturn(req.id)}
                        className="flex items-center gap-1 px-3 py-1 text-xs font-medium text-primary bg-primary-light rounded-md hover:bg-blue-100 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Return Book
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
