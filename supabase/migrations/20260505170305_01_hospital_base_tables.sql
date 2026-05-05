
/*
  # Hospital IT Monitoring - Base Tables (Phase 1)
  
  Creates foundational tables without cross-references:
  - roles
  - users (profiles)
  - locations
  - device_types
  - alert_severities
  - metric_types
  
  RLS is enabled on all tables with basic authenticated access policies.
  Admin enforcement policies will be added after all tables exist.
*/

-- ROLES
CREATE TABLE IF NOT EXISTS roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE roles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view roles"
  ON roles FOR SELECT
  TO authenticated
  USING (true);

INSERT INTO roles (name, description) VALUES
  ('admin', 'Administrador del sistema con acceso completo'),
  ('technician', 'Tecnico de TI con acceso operacional'),
  ('viewer', 'Usuario de solo lectura')
ON CONFLICT (name) DO NOTHING;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  role_id uuid REFERENCES roles(id),
  phone text DEFAULT '',
  department text DEFAULT '',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view users"
  ON users FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can insert own profile"
  ON users FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile"
  ON users FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- LOCATIONS
CREATE TABLE IF NOT EXISTS locations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  building text DEFAULT '',
  floor text DEFAULT '',
  room text DEFAULT '',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view locations"
  ON locations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert locations"
  ON locations FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update locations"
  ON locations FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete locations"
  ON locations FOR DELETE
  TO authenticated
  USING (true);

-- DEVICE_TYPES
CREATE TABLE IF NOT EXISTS device_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  description text DEFAULT '',
  icon text DEFAULT 'server',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE device_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view device_types"
  ON device_types FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert device_types"
  ON device_types FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update device_types"
  ON device_types FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete device_types"
  ON device_types FOR DELETE
  TO authenticated
  USING (true);

INSERT INTO device_types (name, description, icon) VALUES
  ('Servidor', 'Servidores fisicos y virtuales', 'server'),
  ('Router', 'Enrutadores de red', 'router'),
  ('Switch', 'Conmutadores de red', 'network'),
  ('Base de Datos', 'Servidores de base de datos', 'database'),
  ('Equipo Medico', 'Equipos medicos conectados en red', 'activity'),
  ('Workstation', 'Estaciones de trabajo', 'monitor'),
  ('Impresora', 'Impresoras en red', 'printer'),
  ('UPS', 'Sistemas de alimentacion ininterrumpida', 'zap')
ON CONFLICT (name) DO NOTHING;

-- METRIC_TYPES
CREATE TABLE IF NOT EXISTS metric_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  unit text DEFAULT '',
  description text DEFAULT '',
  warning_threshold numeric,
  critical_threshold numeric,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE metric_types ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view metric_types"
  ON metric_types FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert metric_types"
  ON metric_types FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update metric_types"
  ON metric_types FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete metric_types"
  ON metric_types FOR DELETE
  TO authenticated
  USING (true);

INSERT INTO metric_types (name, unit, description, warning_threshold, critical_threshold) VALUES
  ('CPU Usage', '%', 'Porcentaje de uso del procesador', 75, 90),
  ('Memory Usage', '%', 'Porcentaje de uso de memoria RAM', 80, 95),
  ('Disk Usage', '%', 'Porcentaje de uso del disco', 85, 95),
  ('Network Latency', 'ms', 'Latencia de red en milisegundos', 100, 500),
  ('Temperature', 'C', 'Temperatura del dispositivo en Celsius', 70, 85),
  ('Bandwidth', 'Mbps', 'Ancho de banda utilizado', 800, 950),
  ('Uptime', 'hours', 'Tiempo de actividad del dispositivo', NULL, NULL),
  ('Packet Loss', '%', 'Porcentaje de paquetes perdidos', 1, 5)
ON CONFLICT (name) DO NOTHING;

-- ALERT_SEVERITIES
CREATE TABLE IF NOT EXISTS alert_severities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  level integer NOT NULL,
  color text DEFAULT '#6b7280',
  description text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE alert_severities ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view alert_severities"
  ON alert_severities FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert alert_severities"
  ON alert_severities FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update alert_severities"
  ON alert_severities FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete alert_severities"
  ON alert_severities FOR DELETE
  TO authenticated
  USING (true);

INSERT INTO alert_severities (name, level, color, description) VALUES
  ('info', 1, '#3b82f6', 'Informacion general del sistema'),
  ('warning', 2, '#f59e0b', 'Advertencia que requiere atencion'),
  ('critical', 3, '#ef4444', 'Situacion critica que requiere accion inmediata'),
  ('emergency', 4, '#7f1d1d', 'Emergencia - sistema comprometido')
ON CONFLICT (name) DO NOTHING;
