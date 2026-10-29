import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { profileApi } from '../services/profile.api';
import { accessLogApi, AccessLogEntry } from '../services/accessLog.api';
import { qrApi } from '../services/qr.api';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import Button from '../components/ui/Button';
import { CardSkeleton } from '../components/ui/LoadingSkeleton';
import { formatDateTime, calculateAge } from '../utils/formatters';

export default function Dashboard() {
  const { user } = useAuth();
  const [completeness, setCompleteness] = useState<number | null>(null);
  const [recentLogs, setRecentLogs] = useState<AccessLogEntry[]>([]);
  const [qrActive, setQrActive] = useState<boolean | null>(null);
  const [bloodGroup, setBloodGroup] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [compRes, logsRes, qrRes, profRes] = await Promise.allSettled([
          profileApi.getCompleteness(),
          accessLogApi.list({ limit: 5 }),
          qrApi.get(),
          profileApi.get(),
        ]);

        if (compRes.status === 'fulfilled') {
          setCompleteness(compRes.value.data.data.completeness);
        }
        if (logsRes.status === 'fulfilled') {
          setRecentLogs(logsRes.value.data.data);
        }
        if (profRes.status === 'fulfilled') {
          setBloodGroup(profRes.value.data.data.blood_group);
        }
        if (qrRes.status === 'fulfilled') {
          setQrActive(qrRes.value.data.data.is_active);
        }
      } catch {
        // Silently handle — dashboard should still render
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="skeleton h-8 w-64 rounded" />
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <CardSkeleton key={i} />
          ))}
        </div>
      </div>
    );
  }

  const age = calculateAge(user?.date_of_birth || null);

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user?.full_name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Here's an overview of your medical vault
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Profile</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {completeness !== null ? `${completeness}%` : '—'}
              </p>
            </div>
            <span className="text-3xl">🩺</span>
          </div>
          <div className="mt-3">
            <ProgressBar
              value={completeness || 0}
              color={completeness && completeness >= 80 ? 'green' : completeness && completeness >= 50 ? 'yellow' : 'red'}
              showPercentage={false}
            />
          </div>
          <Link to="/profile" className="text-sm text-teal-600 dark:text-teal-400 hover:underline mt-2 inline-block">
            Complete profile →
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">QR Status</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {qrActive === null ? '—' : qrActive ? 'Active' : 'Inactive'}
              </p>
            </div>
            <span className="text-3xl">📱</span>
          </div>
          <div className="mt-3">
            <Badge variant={qrActive ? 'success' : 'danger'}>
              {qrActive ? '● Active' : '○ Inactive'}
            </Badge>
          </div>
          <Link to="/qr" className="text-sm text-teal-600 dark:text-teal-400 hover:underline mt-2 inline-block">
            Manage QR →
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Blood Group</p>
              <p className="text-2xl font-bold text-red-600 dark:text-red-400 mt-1">
                {bloodGroup || '—'}
              </p>
            </div>
            <span className="text-3xl">🩸</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            {age ? `${age} years old` : 'Set your DOB'}
          </p>
          <Link to="/profile" className="text-sm text-teal-600 dark:text-teal-400 hover:underline mt-2 inline-block">
            View profile →
          </Link>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500 dark:text-gray-400">Recent Scans</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                {recentLogs.filter((l) => l.access_type === 'emergency_scan').length}
              </p>
            </div>
            <span className="text-3xl">🚨</span>
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
            {recentLogs.length} total access events
          </p>
          <Link to="/access-logs" className="text-sm text-teal-600 dark:text-teal-400 hover:underline mt-2 inline-block">
            View logs →
          </Link>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card title="Quick Actions">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <Link to="/profile">
            <Button variant="secondary" className="w-full justify-start">🩺 Edit Profile</Button>
          </Link>
          <Link to="/reports">
            <Button variant="secondary" className="w-full justify-start">📄 Upload Report</Button>
          </Link>
          <Link to="/contacts">
            <Button variant="secondary" className="w-full justify-start">📞 Add Contact</Button>
          </Link>
          <Link to="/qr">
            <Button variant="secondary" className="w-full justify-start">📱 Download QR</Button>
          </Link>
        </div>
      </Card>

      {/* Recent Access Logs */}
      <Card title="Recent Activity" action={<Link to="/access-logs"><Button variant="ghost" size="sm">View All</Button></Link>}>
        {recentLogs.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm py-4">No recent activity</p>
        ) : (
          <div className="space-y-3">
            {recentLogs.map((log) => (
              <div
                key={log.id}
                className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-lg">
                    {log.access_type === 'emergency_scan' ? '🚨' : log.access_type === 'authenticated_full' ? '👨‍⚕️' : '🚫'}
                  </span>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white capitalize">
                      {log.access_type.replace('_', ' ')}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {log.ip_address || 'Unknown IP'}
                    </p>
                  </div>
                </div>
                <span className="text-xs text-gray-400">{formatDateTime(log.created_at)}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
