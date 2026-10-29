import { useState, useEffect, useCallback } from 'react';
import { reportsApi, MedicalReport } from '../services/reports.api';
import { useToast } from '../context/ToastContext';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import FileUpload from '../components/ui/FileUpload';
import Table from '../components/ui/Table';
import { REPORT_TYPES } from '../utils/constants';
import { formatDate, formatFileSize, capitalize } from '../utils/formatters';

export default function Reports() {
  const { addToast } = useToast();
  const [reports, setReports] = useState<MedicalReport[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Upload form state
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadTitle, setUploadTitle] = useState('');
  const [uploadType, setUploadType] = useState('other');
  const [uploadLab, setUploadLab] = useState('');
  const [uploadDate, setUploadDate] = useState('');

  const loadReports = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await reportsApi.list({
        search: searchTerm || undefined,
        type: filterType || undefined,
        page,
        limit: 10,
      });
      setReports(res.data.data);
      setTotalPages(res.data.meta?.totalPages || 1);
    } catch {
      addToast('error', 'Failed to load reports');
    } finally {
      setIsLoading(false);
    }
  }, [searchTerm, filterType, page, addToast]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle) {
      addToast('error', 'Please select a file and enter a title');
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('file', uploadFile);
      formData.append('title', uploadTitle);
      formData.append('report_type', uploadType);
      if (uploadLab) formData.append('lab_name', uploadLab);
      if (uploadDate) formData.append('report_date', uploadDate);

      await reportsApi.upload(formData);
      addToast('success', 'Report uploaded successfully');
      setShowUploadModal(false);
      setUploadFile(null);
      setUploadTitle('');
      setUploadType('other');
      setUploadLab('');
      setUploadDate('');
      loadReports();
    } catch {
      addToast('error', 'Failed to upload report');
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this report?')) return;
    try {
      await reportsApi.delete(id);
      addToast('success', 'Report deleted');
      loadReports();
    } catch {
      addToast('error', 'Failed to delete report');
    }
  };

  const handleDownload = async (id: number, title: string) => {
    try {
      const res = await reportsApi.download(id);
      const mime = String(res.headers['content-type'] || '');
      const ext = mime.includes('png') ? 'png' : mime.includes('jpeg') ? 'jpg' : 'pdf';
      const url = window.URL.createObjectURL(new Blob([res.data], { type: mime }));
      const link = document.createElement('a');
      link.href = url;
      link.download = `${title}.${ext}`;
      link.click();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('error', 'Failed to download report');
    }
  };

  const columns = [
    {
      key: 'title',
      header: 'Title',
      render: (row: MedicalReport) => (
        <span className="font-medium text-gray-900 dark:text-white">{row.title}</span>
      ),
    },
    {
      key: 'report_type',
      header: 'Type',
      render: (row: MedicalReport) => (
        <Badge variant="info">{capitalize(row.report_type)}</Badge>
      ),
    },
    {
      key: 'lab_name',
      header: 'Lab',
      render: (row: MedicalReport) => (
        <span className="text-gray-600 dark:text-gray-400">{row.lab_name || '—'}</span>
      ),
    },
    {
      key: 'report_date',
      header: 'Date',
      render: (row: MedicalReport) => formatDate(row.report_date),
    },
    {
      key: 'file_size',
      header: 'Size',
      render: (row: MedicalReport) => formatFileSize(row.file_size),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: MedicalReport) => (
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleDownload(row.id, row.title)}>
            📥
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(row.id)}>
            🗑️
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Medical Reports</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Upload and manage your medical documents</p>
        </div>
        <Button onClick={() => setShowUploadModal(true)}>📄 Upload Report</Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <Input
              placeholder="Search reports..."
              value={searchTerm}
              onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
            />
          </div>
          <select
            value={filterType}
            onChange={(e) => { setFilterType(e.target.value); setPage(1); }}
            className="input-field sm:w-48"
          >
            <option value="">All Types</option>
            {REPORT_TYPES.map((t) => (
              <option key={t.value} value={t.value}>{t.label}</option>
            ))}
          </select>
        </div>
      </Card>

      {/* Reports Table */}
      <Card noPadding>
        <Table
          columns={columns as never}
          data={reports as unknown as Record<string, unknown>[]}
          keyField="id"
          isLoading={isLoading}
          emptyMessage="No reports found. Upload your first report!"
        />
        {totalPages > 1 && (
          <div className="flex items-center justify-between p-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="ghost"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
            >
              ← Previous
            </Button>
            <span className="text-sm text-gray-500">Page {page} of {totalPages}</span>
            <Button
              variant="ghost"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage(page + 1)}
            >
              Next →
            </Button>
          </div>
        )}
      </Card>

      {/* Upload Modal */}
      <Modal isOpen={showUploadModal} onClose={() => setShowUploadModal(false)} title="Upload Report">
        <div className="space-y-4">
          <FileUpload
            onFileSelect={setUploadFile}
            accept=".pdf,.jpg,.jpeg,.png"
            maxSizeMB={10}
          />
          <Input
            label="Report Title"
            placeholder="e.g., CBC Blood Test - March 2024"
            value={uploadTitle}
            onChange={(e) => setUploadTitle(e.target.value)}
          />
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
              Report Type
            </label>
            <select
              value={uploadType}
              onChange={(e) => setUploadType(e.target.value)}
              className="input-field"
            >
              {REPORT_TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </div>
          <Input
            label="Lab Name (optional)"
            placeholder="e.g., Dr. Lal PathLabs"
            value={uploadLab}
            onChange={(e) => setUploadLab(e.target.value)}
          />
          <Input
            label="Report Date (optional)"
            type="date"
            value={uploadDate}
            onChange={(e) => setUploadDate(e.target.value)}
          />
          <div className="flex gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowUploadModal(false)} className="flex-1">
              Cancel
            </Button>
            <Button onClick={handleUpload} isLoading={isUploading} className="flex-1">
              Upload
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
