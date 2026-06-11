-- ==========================================
-- ESQUEMA DE BASE DE DATOS - ASISTEO
-- Micro-SaaS Multi-tenant para Gestión de Academias
-- Alojado en Región Europea con RLS Estricto
-- Todo escrito en Español
-- ==========================================

-- Habilitar extensión UUID si no existe
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Limpieza previa de tablas por si es necesario reiniciar
DROP TABLE IF EXISTS registros_asistencia CASCADE;
DROP TABLE IF EXISTS alumnos_clases CASCADE;
DROP TABLE IF EXISTS clases CASCADE;
DROP TABLE IF EXISTS alumnos CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS academias CASCADE;
DROP FUNCTION IF EXISTS obtener_mi_academia_id CASCADE;
DROP FUNCTION IF EXISTS obtener_mi_rol CASCADE;

-- 1. TABLA: academias (Tenants)
CREATE TABLE academias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    actualizado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    
    -- Configuración de ciclo de cobros e impagos
    reinicio_impagos_dia INTEGER DEFAULT 1 NOT NULL CHECK (reinicio_impagos_dia >= 1 AND reinicio_impagos_dia <= 28),
    
    -- Campos listos para integración de Stripe
    stripe_customer_id TEXT,
    stripe_subscription_id TEXT,
    stripe_status TEXT,
    stripe_price_id TEXT,
    stripe_period_end TIMESTAMP WITH TIME ZONE
);

-- 2. TABLA: usuarios (Perfiles de usuario vinculados al auth.users de Supabase)
CREATE TABLE usuarios (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    nombre TEXT NOT NULL,
    rol TEXT NOT NULL CHECK (rol IN ('administrador', 'profesor')),
    academia_id UUID NOT NULL REFERENCES academias(id) ON DELETE CASCADE,
    activo BOOLEAN DEFAULT TRUE NOT NULL,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 3. TABLA: alumnos (Estudiantes con borrado lógico)
CREATE TABLE alumnos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academia_id UUID NOT NULL REFERENCES academias(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    email TEXT,
    telefono_responsable TEXT NOT NULL, -- Teléfono con código de país para WhatsApp (ej: +34600123456)
    estado_pago TEXT DEFAULT 'pagado' NOT NULL CHECK (estado_pago IN ('pagado', 'impago')),
    activo BOOLEAN DEFAULT TRUE NOT NULL, -- Para Borrado Lógico (Soft Delete)
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    eliminado_en TIMESTAMP WITH TIME ZONE
);

-- 4. TABLA: clases (Asignaturas o grupos horarios)
CREATE TABLE clases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academia_id UUID NOT NULL REFERENCES academias(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    horario TEXT NOT NULL, -- Ej: "Martes y Jueves de 18:00 a 19:30"
    profesor_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- 5. TABLA DE RELACIÓN: alumnos_clases (Muchos a Muchos)
CREATE TABLE alumnos_clases (
    academia_id UUID NOT NULL REFERENCES academias(id) ON DELETE CASCADE,
    alumno_id UUID NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE,
    clase_id UUID NOT NULL REFERENCES clases(id) ON DELETE CASCADE,
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    PRIMARY KEY (alumno_id, clase_id)
);

-- 6. TABLA: registros_asistencia (Control de asistencia por clase, alumno y fecha)
CREATE TABLE registros_asistencia (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    academia_id UUID NOT NULL REFERENCES academias(id) ON DELETE CASCADE,
    alumno_id UUID NOT NULL REFERENCES alumnos(id) ON DELETE CASCADE,
    clase_id UUID NOT NULL REFERENCES clases(id) ON DELETE CASCADE,
    fecha DATE NOT NULL, -- IMPORTANTE: tipo DATE puro (AAAA-MM-DD) para evitar problemas de zona horaria
    estado TEXT NOT NULL CHECK (estado IN ('presente', 'ausente', 'justificado')),
    creado_en TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL,
    CONSTRAINT unique_asistencia_alumno_clase_fecha UNIQUE (alumno_id, clase_id, fecha)
);

-- ==========================================
-- FUNCIONES DE AYUDA PARA SEGURIDAD (RLS)
-- ==========================================

-- Función para obtener la academia_id del usuario conectado
CREATE OR REPLACE FUNCTION obtener_mi_academia_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT academia_id FROM usuarios WHERE id = auth.uid() AND activo = TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Función para obtener el rol del usuario conectado
CREATE OR REPLACE FUNCTION obtener_mi_rol()
RETURNS TEXT AS $$
BEGIN
  RETURN (SELECT rol FROM usuarios WHERE id = auth.uid() AND activo = TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- POLÍTICAS RLS (ROW LEVEL SECURITY)
-- ==========================================

-- Habilitar RLS en todas las tablas
ALTER TABLE academias ENABLE ROW LEVEL SECURITY;
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumnos ENABLE ROW LEVEL SECURITY;
ALTER TABLE clases ENABLE ROW LEVEL SECURITY;
ALTER TABLE alumnos_clases ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros_asistencia ENABLE ROW LEVEL SECURITY;

-- --- Políticas para 'academias' ---
CREATE POLICY ver_mi_academia ON academias
    FOR SELECT USING (id = obtener_mi_academia_id());

CREATE POLICY actualizar_mi_academia ON academias
    FOR UPDATE USING (id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');

-- --- Políticas para 'usuarios' ---
CREATE POLICY ver_usuarios ON usuarios
    FOR SELECT USING (academia_id = obtener_mi_academia_id());

CREATE POLICY admin_gestiona_usuarios ON usuarios
    FOR ALL USING (academia_id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');

-- --- Políticas para 'alumnos' ---
CREATE POLICY ver_alumnos ON alumnos
    FOR SELECT USING (academia_id = obtener_mi_academia_id());

CREATE POLICY admin_gestiona_alumnos ON alumnos
    FOR ALL USING (academia_id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');

-- --- Políticas para 'clases' ---
CREATE POLICY ver_clases ON clases
    FOR SELECT USING (
        academia_id = obtener_mi_academia_id() AND (
            obtener_mi_rol() = 'administrador' OR profesor_id = auth.uid()
        )
    );

CREATE POLICY admin_gestiona_clases ON clases
    FOR ALL USING (academia_id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');

-- --- Políticas para 'alumnos_clases' ---
CREATE POLICY ver_alumnos_clases ON alumnos_clases
    FOR SELECT USING (
        academia_id = obtener_mi_academia_id() AND (
            obtener_mi_rol() = 'administrador' OR 
            clase_id IN (SELECT id FROM clases WHERE profesor_id = auth.uid())
        )
    );

CREATE POLICY admin_gestiona_alumnos_clases ON alumnos_clases
    FOR ALL USING (academia_id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');

-- --- Políticas para 'registros_asistencia' ---
CREATE POLICY ver_registros_asistencia ON registros_asistencia
    FOR SELECT USING (
        academia_id = obtener_mi_academia_id() AND (
            obtener_mi_rol() = 'administrador' OR 
            clase_id IN (SELECT id FROM clases WHERE profesor_id = auth.uid())
        )
    );

CREATE POLICY gestionar_registros_asistencia ON registros_asistencia
    FOR ALL USING (
        academia_id = obtener_mi_academia_id() AND (
            obtener_mi_rol() = 'administrador' OR 
            clase_id IN (SELECT id FROM clases WHERE profesor_id = auth.uid())
        )
    );

-- ==========================================
-- DATOS DE EJEMPLO PARA PRUEBAS
-- ==========================================

-- NOTA: Para probar el login real, se deben registrar usuarios en Auth de Supabase
-- e insertar sus perfiles correspondientes en esta tabla con el UUID correspondiente.
