export const API_URL = import.meta.env.VITE_API_URL || '/api/v1';
export const APP_NAME = import.meta.env.VITE_APP_NAME || 'MedVault';

export const BLOOD_GROUPS = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'] as const;

export const REPORT_TYPES = [
  { value: 'blood_test', label: 'Blood Test' },
  { value: 'xray', label: 'X-Ray' },
  { value: 'mri', label: 'MRI' },
  { value: 'ct_scan', label: 'CT Scan' },
  { value: 'ultrasound', label: 'Ultrasound' },
  { value: 'ecg', label: 'ECG' },
  { value: 'pathology', label: 'Pathology' },
  { value: 'prescription', label: 'Prescription' },
  { value: 'discharge_summary', label: 'Discharge Summary' },
  { value: 'vaccination', label: 'Vaccination' },
  { value: 'other', label: 'Other' },
] as const;

export const ROLES = {
  PATIENT: 'patient',
  DOCTOR: 'doctor',
  ADMIN: 'admin',
} as const;

export const NAV_ITEMS_PATIENT = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/profile', label: 'Medical Profile', icon: '🩺' },
  { path: '/reports', label: 'Reports', icon: '📄' },
  { path: '/contacts', label: 'Emergency Contacts', icon: '📞' },
  { path: '/qr', label: 'My QR Code', icon: '📱' },
  { path: '/sharing', label: 'Sharing', icon: '🔗' },
  { path: '/access-logs', label: 'Access Logs', icon: '📋' },
  { path: '/ai', label: 'AI Assistant', icon: '🤖' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export const NAV_ITEMS_DOCTOR = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/scanner', label: 'QR Scanner', icon: '📷' },
  { path: '/doctor-patients', label: 'My Patients', icon: '👥' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];

export const NAV_ITEMS_ADMIN = [
  { path: '/dashboard', label: 'Dashboard', icon: '📊' },
  { path: '/admin', label: 'Admin Panel', icon: '🛡️' },
  { path: '/settings', label: 'Settings', icon: '⚙️' },
];
