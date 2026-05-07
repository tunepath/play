import * as dotenv from 'dotenv';
import * as path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

function required(key: string, fallback?: string): string {
  const v = process.env[key] ?? fallback;
  if (!v) throw new Error(`Missing required env var: ${key}`);
  return v;
}

export const env = {
  baseUrl: required('HRMS_BASE_URL', 'https://hrms.askeva.net/'),
  admin: {
    username: required('HRMS_USERNAME'),
    password: required('HRMS_PASSWORD'),
  },
  // Optional second account for role-permission tests. When unset, those tests skip.
  staff: {
    username: process.env.HRMS_STAFF_USERNAME,
    password: process.env.HRMS_STAFF_PASSWORD,
  },
  flags: {
    destructive: process.env.DESTRUCTIVE_TESTS === '1' || process.env.DESTRUCTIVE_TESTS === 'true',
    crossBrowser: process.env.CROSS_BROWSER === '1' || process.env.CROSS_BROWSER === 'true',
    responsive: process.env.RESPONSIVE === '1' || process.env.RESPONSIVE === 'true',
    api: process.env.API_TESTS === '1' || process.env.API_TESTS === 'true',
  },
  storageStatePath: path.resolve(__dirname, '..', '.auth', 'admin.json'),
  staffStorageStatePath: path.resolve(__dirname, '..', '.auth', 'staff.json'),
};
