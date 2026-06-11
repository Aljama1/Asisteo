// Definiciones de tipos de la base de datos en Español

export type RolUsuario = 'administrador' | 'profesor';
export type EstadoPagoAlumno = 'pagado' | 'impago';
export type EstadoAsistencia = 'presente' | 'ausente' | 'justificado';

export interface Academia {
  id: string;
  nombre: string;
  creado_en: string;
  actualizado_en: string;
  reinicio_impagos_dia: number;
  
  // Integración con Stripe
  stripe_customer_id: string | null;
  stripe_subscription_id: string | null;
  stripe_status: string | null;
  stripe_price_id: string | null;
  stripe_period_end: string | null;
}

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  rol: RolUsuario;
  academia_id: string;
  activo: boolean;
  creado_en: string;
}

export interface Alumno {
  id: string;
  academia_id: string;
  nombre: string;
  apellidos: string;
  email: string | null;
  telefono_responsable: string;
  estado_pago: EstadoPagoAlumno;
  activo: boolean;
  creado_en: string;
  eliminado_en: string | null;
}

export interface Clase {
  id: string;
  academia_id: string;
  nombre: string;
  descripcion: string | null;
  horario: string;
  profesor_id: string;
  creado_en: string;
}

export interface AlumnoClase {
  academia_id: string;
  alumno_id: string;
  clase_id: string;
  creado_en: string;
}

export interface RegistroAsistencia {
  id: string;
  academia_id: string;
  alumno_id: string;
  clase_id: string;
  fecha: string; // Formato AAAA-MM-DD
  estado: EstadoAsistencia;
  creado_en: string;
}

// Representación de las tablas para el tipo de cliente de Supabase
export interface BaseDatos {
  public: {
    Tables: {
      academias: {
        Row: Academia;
        Insert: Omit<Academia, 'id' | 'creado_en' | 'actualizado_en'> & Partial<Pick<Academia, 'id' | 'creado_en' | 'actualizado_en'>>;
        Update: Partial<Academia>;
      };
      usuarios: {
        Row: Usuario;
        Insert: Omit<Usuario, 'activo' | 'creado_en'> & Partial<Pick<Usuario, 'activo' | 'creado_en'>>;
        Update: Partial<Usuario>;
      };
      alumnos: {
        Row: Alumno;
        Insert: Omit<Alumno, 'id' | 'activo' | 'creado_en' | 'eliminado_en'> & Partial<Pick<Alumno, 'id' | 'activo' | 'creado_en' | 'eliminado_en'>>;
        Update: Partial<Alumno>;
      };
      clases: {
        Row: Clase;
        Insert: Omit<Clase, 'id' | 'creado_en'> & Partial<Pick<Clase, 'id' | 'creado_en'>>;
        Update: Partial<Clase>;
      };
      alumnos_clases: {
        Row: AlumnoClase;
        Insert: Omit<AlumnoClase, 'creado_en'> & Partial<Pick<AlumnoClase, 'creado_en'>>;
        Update: Partial<AlumnoClase>;
      };
      registros_asistencia: {
        Row: RegistroAsistencia;
        Insert: Omit<RegistroAsistencia, 'id' | 'creado_en'> & Partial<Pick<RegistroAsistencia, 'id' | 'creado_en'>>;
        Update: Partial<RegistroAsistencia>;
      };
    };
    Views: {};
    Functions: {};
  };
}
