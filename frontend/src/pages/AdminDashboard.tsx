import { useState, useEffect } from 'react';
import { adminApi } from '../services/admin.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Table from '../components/ui/Table';
import Input from '../components/ui/Input';
import { formatDateTime } from '../utils/formatters';

interface Stats {
  total_users: number;
  active_users: number;
  total_patients: number;
  total_doctors: number;
  total_emergency_scans: number;
  total_uploads: number;
  total_denied_access: number;
}

interface UserRecord {
  id: number;
  full_name: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export default function AdminDashboard() {
  const { addToast } = useToast();
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, usersRes] = await Promise.all([
          adminApi.getStats(),
          adminApi.getUsers({ page, search: searchTerm || undefined }),
        ]);
        setStats(statsRes.data.data);
        setUsers(usersRes.data.data);
      } catch {
        addToast('error', 'Failed to load admin data');
      } finally {
        setIsLoading(false);
      }
    };
    load();
  }, [page, searchTerm, addToast]);

  const toggleUser = async (id: number, currentStatus: boolean) => {
    try {
      await adminApi.toggleUser(id, !currentStatus);
      addToast('success', `User ${!currentStatus ? 'activated' : 'deactivated'}`);
      const res = await adminApi.getUsers({ page, search: searchTerm || undefined });
      setUsers(res.data.data);
    } catch {
      addToast('error', 'Failed to update user');
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-48 rounded" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => <Card key={i}><div className="skeleton h-20 rounded" /></Card>)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Admin Dashboard</h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">System overview and user management</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <p className="text-sm text-gray-500">Total Users</p>
            <p className="text-3xl font-bold text-gray-900 dark:text-white">{stats.total_users}</p>
            <p className="text-xs text-green-600">{stats.active_users} active</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">Patients</p>
            <p className="text-3xl font-bold text-teal-600">{stats.total_patients}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">Doctors</p>
            <p className="text-3xl font-bold text-blue-600">{stats.total_doctors}</p>
          </Card>
          <Card>
            <p className="text-sm text-gray-500">Emergency Scans</p>
            <p className="text-3xl font-bold text-red-600">{stats.total_emergency_scans}</p>
            <p className="text-xs text-gray-400">{stats.total_denied_access} denied</p>
          </Card>
        </div>
      )}

      {/* Users */}
      <Card title="User Management">
        <div className="mb-4">
          <Input
            placeholder="Search users by name or email..."
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
          />
        </div>
        <Table
          columns={[
            { key: 'full_name', header: 'Name', render: (row: Record<string, unknown>) => <span className="font-medium">{String(row.full_name)}</span> },
            { key: 'email', header: 'Email' },
            {
              key: 'role',
              header: 'Role',
              render: (row: Record<string, unknown>) => {
                const role = String(row.role);
                return (
                  <Badge variant={role === 'admin' ? 'danger' : role === 'doctor' ? 'info' : 'default'}>
                    {role}
                  </Badge>
                );
              },
            },
            {
              key: 'is_active',
              header: 'Status',
              render: (row: Record<string, unknown>) => (
                <Badge variant={row.is_active ? 'success' : 'danger'}>
                  {row.is_active ? 'Active' : 'Inactive'}
                </Badge>
              ),
            },
            { key: 'created_at', header: 'Joined', render: (row: Record<string, unknown>) => formatDateTime(String(row.created_at)) },
            {
              key: 'actions',
              header: 'Actions',
              render: (row: Record<string, unknown>) => (
                <Button
                  variant={row.is_active ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => toggleUser(Number(row.id), Boolean(row.is_active))}
                >
                  {row.is_active ? 'Deactivate' : 'Activate'}
                </Button>
              ),
            },
          ]}
          data={users as unknown as Record<string, unknown>[]}
          keyField="id"
          emptyMessage="No users found"
        />
      </Card>
    </div>
  );
}
