import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Role = {
  id: string;
  name: string;
  description: string;
  created_at: string;
};

export type UserProfile = {
  id: string;
  full_name: string;
  email: string;
  role_id: string | null;
  phone: string;
  department: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  roles?: Role;
};

export type Location = {
  id: string;
  name: string;
  building: string;
  floor: string;
  room: string;
  description: string;
  created_at: string;
};

export type DeviceType = {
  id: string;
  name: string;
  description: string;
  icon: string;
  created_at: string;
};

export type Device = {
  id: string;
  name: string;
  hostname: string;
  ip_address: string;
  mac_address: string;
  device_type_id: string | null;
  location_id: string | null;
  status: 'online' | 'offline' | 'warning' | 'critical' | 'unknown';
  manufacturer: string;
  model: string;
  serial_number: string;
  os: string;
  os_version: string;
  description: string;
  is_critical: boolean;
  last_seen: string | null;
  created_at: string;
  updated_at: string;
  device_types?: DeviceType;
  locations?: Location;
};

export type MetricType = {
  id: string;
  name: string;
  unit: string;
  description: string;
  warning_threshold: number | null;
  critical_threshold: number | null;
  created_at: string;
};

export type Metric = {
  id: string;
  device_id: string;
  metric_type_id: string;
  value: number;
  recorded_at: string;
  devices?: Device;
  metric_types?: MetricType;
};

export type AlertSeverity = {
  id: string;
  name: string;
  level: number;
  color: string;
  description: string;
  created_at: string;
};

export type Alert = {
  id: string;
  device_id: string | null;
  severity_id: string | null;
  metric_type_id: string | null;
  title: string;
  message: string;
  value: number | null;
  threshold: number | null;
  status: 'active' | 'acknowledged' | 'resolved';
  acknowledged_by: string | null;
  acknowledged_at: string | null;
  resolved_at: string | null;
  created_at: string;
  devices?: Device;
  alert_severities?: AlertSeverity;
  metric_types?: MetricType;
};
