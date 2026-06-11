# Manual de Usuario Principal - Asisteo

Bienvenido al **Manual de Usuario Principal de Asisteo**, el Micro-SaaS unificado para la gestión inteligente de academias locales. En este documento se explican de forma detallada todos los flujos de trabajo de la plataforma, desde el registro inicial hasta el control de cobros y el envío de notificaciones.

---

## 🧭 1. Registro e Inicio de Sesión

Asisteo cuenta con una pantalla de acceso unificada en `/login` que permite tanto iniciar sesión en cuentas existentes como registrar una nueva academia para demostraciones rápidas.

### Iniciar Sesión
1. Introduce tu **correo electrónico** y **contraseña** asignados.
2. Haz clic en **Entrar al Dashboard**.
3. El sistema detectará automáticamente tu rol (`administrador` o `profesor`) y te redirigirá a la vista correspondiente.

### Probar con Cuentas Demo Rápidas
En la parte inferior del formulario de login, se encuentran dos botones de acceso rápido:
- **Administrador**: Rellena las credenciales de administrador de la academia de pruebas (`admin@academia.com`).
- **Profesor**: Rellena las credenciales del profesor de pruebas (`profesor@academia.com`).
*(Nota: Para que funcionen, debes haber creado primero la academia demo o haber ejecutado el script de inicialización en la base de datos).*

### Registrar Nueva Academia
Si deseas registrar tu propia academia desde cero:
1. Haz clic en la pestaña **Registrar Academia** en la tarjeta de acceso.
2. Rellena los datos solicitados:
   - **Nombre de la Academia** (ej. Academia de Música Chopin).
   - **Nombre del Administrador** (tu nombre completo).
   - **Correo Electrónico**.
   - **Contraseña** (mínimo 6 caracteres).
3. Haz clic en **Registrar y Crear Cuenta**. Serás redirigido automáticamente a la pestaña de inicio de sesión tras el registro.

---

## 👥 2. Gestión de Alumnos

Disponible en la sección **Alumnos** del menú lateral. La visualización varía según el rol del usuario conectado.

### Vistas del Administrador (Control Total)
El administrador puede realizar todas las operaciones sobre los estudiantes:
- **Búsqueda y Filtros**: Busca estudiantes por nombre, apellidos o correo en tiempo real mediante la barra de búsqueda superior. Utiliza los filtros para listar a **Todos**, alumnos **Al día** (pagado) o alumnos **Impagos**.
- **Registrar Alumno**: Haz clic en el botón **Añadir**. Introduce el nombre, apellidos, correo y teléfono de contacto (es recomendable que tenga el código de país para WhatsApp, ej. `+34600123456`).
- **Cambiar Estado de Pago**: Haz clic directamente sobre la etiqueta del estado de pago (ej. **Al día** o **Impago**) en la tabla de alumnos. El sistema alternará instantáneamente su estado financiero en la base de datos.
- **Editar Alumno**: Haz clic en el icono de lápiz para modificar los datos de contacto.
- **Eliminar Alumno (Borrado Lógico)**: Haz clic en el icono de papelera. El sistema realizará un borrado lógico: el alumno se ocultará de los listados activos pero sus asistencias históricas se conservarán intactas.

### Vistas del Profesor (Solo Lectura)
Los profesores tienen acceso a los datos de contacto de los alumnos para comunicarse en caso de emergencia, pero **no pueden** registrar nuevos alumnos, modificar sus datos ni alterar sus estados de pago.

---

## 🏫 3. Gestión de Clases y Grupos

Disponible en la sección **Clases** del menú.

### Crear y Modificar Grupos (Solo Administrador)
1. Haz clic en **Nueva Clase** en la barra lateral del listado de grupos.
2. Introduce el nombre del grupo (ej. *Inglés B2 Avanzado*), el horario (*Martes y Jueves 17:00 a 18:30*) y selecciona el profesor encargado de la lista desplegable.
3. Puedes añadir una descripción opcional. Haz clic en **Crear Clase**.

### Inscripción de Alumnos (Solo Administrador)
1. Selecciona una clase de la lista lateral para abrir su panel de detalles.
2. En la tarjeta **Inscribir Alumno en este Grupo**, selecciona un alumno del desplegable (solo aparecerán los alumnos activos de la academia que no estén ya inscritos).
3. Haz clic en **Inscribir**.
4. Para dar de baja a un alumno del grupo, haz clic en el botón con icono de usuario y una cruz roja al lado de su nombre en la tabla inferior.

---

## 📝 4. Control de Asistencia y Alerta de WhatsApp

Esta es la funcionalidad principal para el día a día de los profesores y administradores.

### Pasar Lista Diariamente
1. En la sección **Clases**, selecciona el grupo correspondiente.
2. Haz clic en el botón azul **Pasar Lista**. Se abrirá una ventana emergente.
3. **Selecciona la Fecha**: Por defecto se cargará la fecha actual de tu dispositivo. Si deseas pasar lista de un día anterior, cambia la fecha. El sistema cargará automáticamente los estados que se hubieran guardado previamente para ese día específico.
4. **Marcar Estados**: Para cada alumno inscrito, selecciona uno de los tres estados:
   - **Presente** (asistió a clase).
   - **Ausente** (faltó sin justificar).
   - **Justificado** (faltó pero avisó previamente).
5. **Enviar Notificación de Ausencia por WhatsApp**:
   - Si marcas a un alumno como **Ausente**, aparecerá un botón verde de WhatsApp al lado de su selector de estado.
   - Al hacer clic, se abrirá una nueva pestaña redirigiendo a **WhatsApp Web** con el número de teléfono del responsable precargado y un mensaje personalizado en español:
     *«Hola, le informamos que [Nombre Alumno] no ha asistido a la clase de "[Nombre Clase]" hoy [Fecha]. Un saludo de la dirección.»*
   - Solo debes hacer clic en "Enviar" dentro de tu aplicación o navegador de WhatsApp.
6. **Guardar**: Haz clic en **Guardar Registro** para sincronizar la asistencia en la base de datos de Supabase.

---

## 📊 5. Histórico de Asistencias

Disponible en la sección **Historial Asistencia**.
- Permite buscar y auditar faltas pasadas.
- Ofrece filtros por **Rango de Fechas** (Desde / Hasta) y por **Grupo/Clase**.
- Muestra una tabla con los registros de asistencia históricos ordenados de más recientes a más antiguos.
- Si detectas una falta injustificada en el historial, puedes volver a hacer clic en el botón verde de WhatsApp para enviar un recordatorio del aviso de ausencia al responsable.

---

## ⚙️ 6. Configuración de Cobros y Suscripción

Disponible únicamente para usuarios con rol **Administrador** en la sección **Configuración / Cobros**.

### Configuración del Reinicio Cíclico
- Establece en el formulario de la izquierda el día del mes en el que deseas que comience el ciclo de cobros (un número del 1 al 28).
- Al llegar ese día, el sistema pasará automáticamente a todos los alumnos activos al estado **Impago** para que inicies el proceso de cobro del mes.

### Acciones Administrativas Inmediatas
- Si necesitas reiniciar todos los estados de pago de la academia de forma inmediata, haz clic en **Forzar Reinicio a Impagos Ahora**. Todos tus alumnos pasarán instantáneamente a estado "Impago" para permitirte cobrarles de forma manual.

### Suscripción con Stripe (Simulación)
Asisteo está preparado técnicamente para enlazarse con Stripe. El panel derecho muestra los datos de la suscripción actual de tu academia (Trial, Activa o Cancelada).
Para fines de demostración y pruebas de integración, puedes utilizar el **Simulador de Stripe** en la parte inferior para forzar cambios en la suscripción y verificar cómo responde el sistema (ej. cambiar a Plan Premium y estado *Impago Pendiente*).
