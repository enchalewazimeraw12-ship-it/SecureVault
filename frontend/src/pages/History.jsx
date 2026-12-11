import { useEffect, useState } from 'react';
import { Trash2 } from 'lucide-react';
import api from '../services/api';

const FILTERS = ['ALL', 'ENCRYPT', 'DECRYPT', 'FAILED'];
const PAGE_SIZE = 10;

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

export default function History() {
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [pendingAction, setPendingAction] = useState('');
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    let active = true;
    api.get('/files/history')
      .then((res) => {
        if (active) setLogs(res.data.history);
      })
      .catch((error) => {
        if (active) {
          setFeedback({ type: 'error', text: getErrorMessage(error, 'Could not load activity history.') });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filteredLogs = logs.filter((log) => {
    const matchesFilter = filter === 'ALL'
      || (filter === 'FAILED' ? log.status === 'FAILED' : log.action === filter);
    const matchesSearch = (log.fileName || '').toLocaleLowerCase().includes(search.trim().toLocaleLowerCase());
    return matchesFilter && matchesSearch;
  });
  const pageCount = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));
  const page = Math.min(currentPage, pageCount);
  const visibleLogs = filteredLogs.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleDelete = async (log) => {
    setPendingAction(log.id);
    setFeedback(null);
    try {
      await api.delete(`/files/history/${encodeURIComponent(log.id)}`);
      setLogs((currentLogs) => currentLogs.filter((entry) => entry.id !== log.id));
      setFeedback({ type: 'success', text: 'History entry deleted.' });
    } catch (error) {
      setFeedback({ type: 'error', text: getErrorMessage(error, 'Could not delete the history entry.') });
    } finally {
      setPendingAction('');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('Clear all activity history? This cannot be undone.')) return;
    setPendingAction('clear');
    setFeedback(null);
    try {
      await api.delete('/files/history');
      setLogs([]);
      setCurrentPage(1);
      setFeedback({ type: 'success', text: 'Activity history cleared.' });
    } catch (error) {
      setFeedback({ type: 'error', text: getErrorMessage(error, 'Could not clear activity history.') });
    } finally {
      setPendingAction('');
    }
  };

  return (
    <div>
      <div className="card">
        <div className="history-header">
          <h2>Activity History</h2>
          <button
            type="button"
            className="btn btn-danger"
            onClick={handleClear}
            disabled={logs.length === 0 || Boolean(pendingAction)}
          >
            <Trash2 size={16} /> Clear History
          </button>
        </div>

        {feedback && (
          <div className={`alert ${feedback.type === 'error' ? 'alert-error' : 'alert-success'}`} role="alert">
            {feedback.text}
          </div>
        )}

        <div className="history-controls">
          <div className="history-filters" aria-label="Filter activity history">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={`btn ${filter === item ? 'btn-primary' : 'btn-outline'} history-filter`}
                onClick={() => {
                  setFilter(item);
                  setCurrentPage(1);
                }}
                aria-pressed={filter === item}
              >
                {item}
              </button>
            ))}
          </div>
          <input
            className="history-search"
            type="search"
            placeholder="Search by filename"
            aria-label="Search history by filename"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <p className="history-retention-note">Logs older than 7 days are automatically removed.</p>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Time</th>
                <th>Action</th>
                <th>File</th>
                <th>Status</th>
                <th>Details</th>
                <th>Manage</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan="6">Loading activity history...</td></tr>
              ) : visibleLogs.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    {logs.length === 0 ? 'No activity recorded yet.' : 'No history entries match your filters.'}
                  </td>
                </tr>
              ) : visibleLogs.map((log) => (
                <tr key={log.id}>
                  <td>{new Date(log.timestamp).toLocaleString()}</td>
                  <td>{log.action}</td>
                  <td>{log.fileName}</td>
                  <td>
                    <span className={`badge ${log.status === 'SUCCESS' ? 'badge-ok' : 'badge-fail'}`}>
                      {log.status}
                    </span>
                  </td>
                  <td>{log.details}</td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger history-delete-btn"
                      aria-label={`Delete history entry for ${log.fileName || 'this file'}`}
                      title="Delete history entry"
                      onClick={() => handleDelete(log)}
                      disabled={Boolean(pendingAction)}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="history-pagination">
          <span>
            {filteredLogs.length === 0
              ? 'Showing 0 of 0'
              : `Showing ${(page - 1) * PAGE_SIZE + 1}-${Math.min(page * PAGE_SIZE, filteredLogs.length)} of ${filteredLogs.length}`}
          </span>
          <div className="history-page-buttons">
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCurrentPage((current) => Math.max(1, current - 1))}
              disabled={page <= 1}
            >
              Previous
            </button>
            <span>Page {page} of {pageCount}</span>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setCurrentPage((current) => Math.min(pageCount, current + 1))}
              disabled={page >= pageCount}
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
