# Asisteo - Micro-SaaS Multi-tenant para Gestión de Academias Locales

**Asisteo** es una plataforma unificada en formato Micro-SaaS diseñada para simplificar la gestión diaria de academias locales (música, idiomas, deportes, artes, etc.). Este MVP permite administrar alumnos, organizar grupos de clases, realizar el control de asistencia diario en tres estados con alertas inmediatas por WhatsApp Web, y controlar el ciclo de cobros y estados de pago de forma multi-tenant.

El sistema ha sido estructurado bajo una **arquitectura limpia orientada a características (features)** para garantizar el mantenimiento, escalabilidad y legibilidad de código siguiendo principios SOLID y DRY.

---

## 🚀 Características del MVP

1. **Aislamiento Multi-tenant Completo**:
   - Cada academia (tenant) opera de forma independiente y segura.
   - Seguridad a nivel de fila (**Row Level Security - RLS**) estricta de Supabase en región europea para asegurar que ningún usuario pueda leer o escribir datos de otra academia.
2. **Control de Acceso basado en Roles (RBAC)**:
   - **Administrador**: Acceso total al panel de control, CRUD de alumnos y clases, inscripciones, control de cobros manuales, configuraciones del ciclo y simulación de Stripe.
   - **Profesor**: Acceso limitado exclusivamente a ver y tomar asistencia en las clases que tiene asignadas.
3. **Pase de Lista en 3 Estados y Alerta WhatsApp**:
   - Estados de asistencia: **Presente**, **Ausente** y **Justificado**.
   - Para las ausencias, se activa un botón de aviso inmediato por **WhatsApp Web** con un mensaje en español autocompletado y codificado con los detalles de la falta del alumno (nombre, grupo y fecha) basándose en la hora local del dispositivo del profesor.
   - La columna de fecha es de tipo `DATE` pura (sin zona horaria) para eliminar desfases de cambio de fecha en horas de la tarde.
4. **Borrado Lógico (Soft Delete) de Alumnos**:
   - Al eliminar un alumno, se establece su campo `activo` en `false` y se registra `eliminado_en`.
   - Esto oculta al alumno de las vistas activas pero conserva todo su historial de asistencia y cobros, evitando registros huérfanos.
5. **Reinicio Cíclico Configurable de Impagos**:
   - Cada academia puede definir el día de cobros (1 al 28 del mes).
   - Servicio API en `/api/tareas/reiniciar-impagos` para automatizar o simular mediante una tarea programada (cron) el paso de todos los alumnos activos al estado `'impago'` en el día correspondiente de su academia.
   - Panel de control de cobros con botón manual inmediato de reinicio exclusivo para administradores.
6. **Preparación para Stripe**:
   - Esquema de base de datos (`academias`) y tipados de TypeScript preparados para una integración inmediata con Stripe (campos `stripe_customer_id`, `stripe_subscription_id`, `stripe_status`, etc.).
   - Panel simulador de suscripción de Stripe integrado en la vista de configuración para pruebas visuales.

---

## 🛠️ Tecnologías Utilizadas

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript.
- **Estilos**: Tailwind CSS v4, Lucide React (Iconos).
- **Temas**: Tema claro y oscuro seleccionable mediante clase `.dark` (persistencia en `localStorage`).
- **Base de Datos**: Supabase (PostgreSQL) con políticas RLS y funciones de seguridad definidoras.

---

## 📂 Estructura del Código (Features Architecture)

El código fuente está estructurado bajo `src/` agrupando la lógica de negocio por características auto-contenidas:

- **`src/app/`**: Enrutador de Next.js (App Router).
  - `(auth)/login`: Acceso unificado e inicio de sesión.
  - `(dashboard)/dashboard`: Panel principal dinámico según el rol.
  - `(dashboard)/alumnos`: Gestión de estudiantes activos, estados de cobro y borrado lógico.
  - `(dashboard)/clases`: CRUD de clases, asignación de profesores y alumnos, pase de lista interactivo.
  - `(dashboard)/asistencia`: Filtros e histórico de asistencias con re-envío de avisos WhatsApp.
  - `(dashboard)/configuracion`: Ajustes del día de reinicio, forzado manual y simulador Stripe.
  - `api/tareas/reiniciar-impagos`: Tarea programable del ciclo de facturación.
- **`src/features/`**: Componentes visuales y Server Actions dedicados por dominio.
  - `autenticacion/` (acciones.ts, componentes de inicio y registro)
  - `alumnos/` (acciones.ts, listados y modales CRUD)
  - `clases/` (acciones.ts, paneles de asignación)
  - `asistencia/` (acciones.ts, pase de lista en 3 estados)
  - `configuracion/` (acciones.ts, simulación Stripe y cobros)
  - `estadisticas/` (acciones.ts, cómputo de KPIs)
- **`src/components/ui/`**: Catálogo de componentes visuales nativos premium (Boton, Tarjeta, Entrada, Seleccion, Tabla, Dialogo).
- **`src/tipos/`**: Tipados e interfaces tipadas en español (`base-datos.ts`).
- **`src/lib/`**: Inicializadores de cliente Supabase y funciones de utilidad CSS (`utils.ts`).

---

## 🔑 Configuración del Entorno y Supabase

### 1. Variables de Entorno (`.env.local`)
Crea un archivo `.env.local` en la raíz del proyecto basándote en el ejemplo `.env.local.example`:

```env
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-clave-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-clave-service-role-key
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### 2. Base de Datos en Supabase (SQL Editor)
Accede al editor SQL en tu panel de Supabase y ejecuta las instrucciones que se encuentran en el archivo **`supabase_esquema.sql`** en la raíz del proyecto. Este script creará:
- Las tablas (`academias`, `usuarios`, `alumnos`, `clases`, `alumnos_clases`, `registros_asistencia`).
- Funciones de seguridad (`obtener_mi_academia_id`, `obtener_mi_rol`).
- Políticas RLS en todas las tablas para garantizar el aislamiento multi-tenant y las restricciones del rol de profesor.

---

## 💻 Ejecución del Proyecto Localmente

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```
2. Ejecuta el servidor de desarrollo local:
   ```bash
   npm run dev
   ```
3. Abre [http://localhost:3000](http://localhost:3000) en tu navegador para ver la landing page.

---

## 📖 Documentación Adicional en `docs/`

Encuentra guías detalladas e independientes listas para abrir en tu navegador o leer desde el editor en la carpeta `docs/`:

- **Manual de Usuario Principal**: Explicación de flujos de trabajo, pase de lista, WhatsApp y administración.
  - Markdown: [Manual_Usuario.md](file:///c:/Users/manue/Escritorio/PROYECTOS/Asisteo/Asisteo/docs/Manual_Usuario.md)
  - HTML: [Manual_Usuario.html](file:///c:/Users/manue/Escritorio/PROYECTOS/Asisteo/Asisteo/docs/Manual_Usuario.html)
- **Manual del Desarrollador**: Detalles de la base de datos, políticas RLS, Server Actions, Stripe, y despliegue del cron.
  - Markdown: [Manual_Desarrollador.md](file:///c:/Users/manue/Escritorio/PROYECTOS/Asisteo/Asisteo/docs/Manual_Desarrollador.md)
  - HTML: [Manual_Desarrollador.html](file:///c:/Users/manue/Escritorio/PROYECTOS/Asisteo/Asisteo/docs/Manual_Desarrollador.html)
