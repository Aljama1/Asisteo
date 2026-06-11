# Manual del Desarrollador - Asisteo

Este es el **Manual del Desarrollador de Asisteo**, que detalla la arquitectura técnica, el diseño de la base de datos, las políticas de seguridad de Supabase y las pautas para extender e integrar servicios de terceros (como Stripe).

---

## 🏗️ 1. Arquitectura de Software

El proyecto sigue una **arquitectura basada en características (Features)** dentro del directorio `src/`. Esto agrupa componentes visuales, lógica de negocio y acciones del servidor por dominios, evitando que el código de un dominio contamine a otro.

```text
src/
├── app/                  # Enrutamiento de Next.js
├── components/           # Componentes comunes e UI premium base
├── features/             # Módulos de lógica por dominio
│   ├── alumnos/          # Acciones del servidor y vistas de estudiantes
│   ├── asistencia/       # Lógica del pase de lista y cálculos
│   ├── autenticacion/    # Inicio de sesión, registro y sesiones
│   ├── configuracion/    # Ajustes, cobros manuales y Stripe
│   └── estadisticas/     # Cómputo de KPIs y agregados del Dashboard
├── lib/                  # Clientes e inicializaciones de bibliotecas
└── tipos/                # Tipados en español (base-datos.ts)
```

---

## 📅 2. Control de Zona Horaria y Fechas en Asistencias

Para erradicar los desfases horarios (causados cuando se pasa lista a final de la tarde y el servidor convierte a UTC guardándolo con el día siguiente):
1. **Frontend**: Captura la fecha del dispositivo del usuario y genera una cadena pura en formato de texto `AAAA-MM-DD` (ej: `2026-06-11`).
2. **Base de Datos**: La tabla `registros_asistencia` utiliza una columna `fecha` de tipo **`DATE` pura** (sin zona horaria) en lugar de un `TIMESTAMP`. Esto asegura que la fecha se guarde literalmente como se envía desde el cliente, sin ninguna conversión de horas.

---

## 🔐 3. Seguridad a Nivel de Fila (RLS) y Multi-tenant

Supabase RLS garantiza que los datos de cada academia estén estrictamente aislados. Para ello, todas las consultas y escrituras se filtran comparando el `academia_id` del usuario conectado en la tabla `usuarios` (cuyo ID se enlaza a `auth.uid()`).

### Funciones de Seguridad en Base de Datos
Para optimizar las políticas, se definieron dos funciones con el rol `SECURITY DEFINER` (para permitir la lectura de perfiles sin caer en recursión infinita):

```sql
-- Obtener la academia_id del usuario conectado
CREATE OR REPLACE FUNCTION obtener_mi_academia_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT academia_id FROM usuarios WHERE id = auth.uid() AND activo = TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Obtener el rol del usuario conectado
CREATE OR REPLACE FUNCTION obtener_mi_rol()
RETURNS TEXT AS $$
BEGIN
  RETURN (SELECT rol FROM usuarios WHERE id = auth.uid() AND activo = TRUE);
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
```

### Ejemplos de Políticas RLS

- **Visualización de Clases**: Los administradores pueden ver todas las clases de su academia. Los profesores solo pueden ver aquellas en las que han sido asignados como docentes.
  ```sql
  CREATE POLICY ver_clases ON clases
      FOR SELECT USING (
          academia_id = obtener_mi_academia_id() AND (
              obtener_mi_rol() = 'administrador' OR profesor_id = auth.uid()
          )
      );
  ```
- **Control Total para Administradores**: El administrador tiene control total sobre estudiantes y asignaciones.
  ```sql
  CREATE POLICY admin_gestiona_alumnos ON alumnos
      FOR ALL USING (academia_id = obtener_mi_academia_id() AND obtener_mi_rol() = 'administrador');
  ```

---

## ⚙️ 4. Tarea Programable (Cron Job) de Reinicio de Impagos

El reinicio cíclico automático se apoya en un endpoint GET: `/api/tareas/reiniciar-impagos`.

### Comportamiento del Endpoint
1. Se consulta el día actual del mes (ej: día 15).
2. Se buscan todas las academias registradas en el sistema cuya configuración de `reinicio_impagos_dia` sea igual a `15`.
3. Se actualizan todos los alumnos activos de esas academias específicas a estado `'impago'`.
4. El endpoint permite pasar el parámetro `?dia=X` en la URL para probar y depurar la lógica manualmente desde un cliente HTTP (ej: `/api/tareas/reiniciar-impagos?dia=1`).

### Configuración del Cron
Puedes programar la llamada a este endpoint diariamente a primera hora de la mañana (ej: 06:00 AM) utilizando:
- **Vercel Cron Jobs**: Añadiendo la configuración en `vercel.json`.
- **GitHub Actions**: Configurando un flujo de trabajo programado (schedule workflow) con `curl`.
- **Supabase pg_cron**: Ejecutando llamadas HTTP directas desde la base de datos si se tiene la extensión habilitada.

---

## 💳 5. Integración Inmediata con Stripe

La tabla `academias` cuenta con los siguientes campos listos para almacenar el estado de suscripción de Stripe:
- `stripe_customer_id`: Identificador de cliente en Stripe.
- `stripe_subscription_id`: Identificador de la suscripción del cliente.
- `stripe_status`: Estado devuelto por Stripe (ej: `active`, `trialing`, `past_due`, `canceled`).
- `stripe_price_id`: Identificador del plan/precio contratado.
- `stripe_period_end`: Timestamp de finalización del ciclo contratado.

### Cómo Conectar Stripe Webhooks
Cuando integres la pasarela real:
1. Crea una API route en tu Next.js `/api/webhooks/stripe` para recibir eventos de Stripe.
2. Utiliza la biblioteca oficial `stripe` de npm.
3. Escucha los eventos clave:
   - `customer.subscription.created`
   - `customer.subscription.updated`
   - `customer.subscription.deleted`
4. En cada evento, extrae el `stripe_customer_id` y actualiza los campos correspondientes en la tabla `academias` utilizando el cliente administrativo de Supabase (`service_role`). El dashboard responderá automáticamente bloqueando o permitiendo el acceso según el `stripe_status` guardado.
