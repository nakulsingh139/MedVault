import { useState, useEffect, useCallback } from 'react';
import { accessLogApi, AccessLogEntry } from '../services/accessLog.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Table from '../components/ui/Table';
import { formatDateTime } from '../utils/formatters';

export default function AccessLogs() {
  const { addToast } = useToast();
  const [logs, setLogs] = useState<AccessLogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);

  const loadLogs = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await accessLogApi.list({
        access_type: filterType || undefined,
        page,
        limit: 20,
      });
      setLogs(res.data.data);
      setTotalPages(res.data.meta?.totalPages || 1);
      setTotal(res.data.meta?.total || 0);
    } catch {
      addToast('error', 'Failed to load access logs');
    } finally {
      setIsLoading(false);
    }
  }, [filterType, page, addToast]);

  useEffect(() => {
    loadLogs();
  }, [loadLogs]);

  const getAccessTypeBadge = (type: string) => {
    switch (type) {
      case 'emergency_scan':
        return <Badge variant="danger">🚨 Emergency Scan</Badge>;
      case 'authenticated_full':
        return <Badge variant="info">👨‍⚕️ Doctor View</Badge>;
      case 'denied':
        return <Badge variant="warning">🚫 Denied</Badge>;
      default:
        return <Badge>{type}</Badge>;
    }
  };

  const columns = [
    {
      key: 'access_type',
      header: 'Type',
      render: (row: Record<string, unknown>) => getAccessTypeBadge(String(row.access_type)),
    },
    {
      key: 'accessed_by_name',
      header: 'Accessed By',
      render: (row: Record<string, unknown>) => (
        <span className="text-gray-900 dark:text-white">
          {row.accessed_by_name ? String(row.accessed_by_name) : 'Anonymous (QR Scan)'}
        </span>
      ),
    },
    {
      key: 'ip_address',
      header: 'IP Address',
      render: (row: Record<string, unknown>) => (
        <span className="font-mono text-sm text-gray-600 dark:text-gray-400">
          {String(row.ip_address || 'Unknown')}
        </span>
      ),
    },
    {
      key: 'created_at',
      header: 'When',
      render: (row: Record<string, unknown>) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDateTime(String(row.created_at))}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Access Logs</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          See who has accessed your medical data and when ({total} total events)
        </p>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-wrap gap-2">
          {['', 'emergency_scan', 'authenticated_full', 'denied'].map((type) => (
            <Button
              key={type}
              variant={filterType === type ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => { setFilterType(type); setPage(1); }}
            >
              {type === '' ? 'All' : type === 'emergency_scan' ? '🚨 Emergency' : type === 'authenticated_full' ? '👨‍⚕️ Doctor' : '🚫 Denied'}
            </Button>
          ))}
        </div>
      </Card>

      {/* Logs Table */}
      <Card noPadding>
        <Table
          columns={columns}
          data={logs as unknown as Record<string, unknown>[]}
          keyField="id"
          isLoading={isLoading}
          emptyMessage="No access logs found"
        />
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
            <Button variant="ghost" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
              ← Previous
            </Button>
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            <Button variant="ghost" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
              Next →
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}
