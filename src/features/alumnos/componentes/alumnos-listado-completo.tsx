'use client';

import * as React from 'react';
import { Alumno, RolUsuario, EstadoPagoAlumno } from '@/tipos/base-datos';
import {
  crearAlumno,
  actualizarAlumno,
  eliminarAlumnoLogico,
  cambiarEstadoPagoAlumno,
} from '../acciones';
import { Tabla, TablaCabecera, TablaCuerpo, TablaFila, TablaCabeceraCelda, TablaCelda } from '@/components/ui/tabla';
import { Tarjeta, TarjetaContenido } from '@/components/ui/tarjeta';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import { Dialogo } from '@/components/ui/dialogo';
import { Plus, Search, Edit2, Trash2, Mail, Phone, CircleDot, UserPlus, CreditCard } from 'lucide-react';

interface AlumnosListadoCompletoProps {
  alumnosIniciales: Alumno[];
  rolUsuario: RolUsuario;
}

export function AlumnosListadoCompleto({ alumnosIniciales, rolUsuario }: AlumnosListadoCompletoProps) {
  const [alumnos, setAlumnos] = React.useState<Alumno[]>(alumnosIniciales);
  const [busqueda, setBusqueda] = React.useState('');
  const [filtroPago, setFiltroPago] = React.useState<'todos' | EstadoPagoAlumno>('todos');

  // Estado para los modales
  const [modalAbierto, setModalAbierto] = React.useState(false);
  const [alumnoEditando, setAlumnoEditando] = React.useState<Alumno | null>(null);

  // Campos del formulario
  const [nombre, setNombre] = React.useState('');
  const [apellidos, setApellidos] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [telefono, setTelefono] = React.useState('');
  const [cargandoForm, setCargandoForm] = React.useState(false);
  const [errorForm, setErrorForm] = React.useState<string | null>(null);

  // Sincronizar alumnos si cambia la propiedad inicial
  React.useEffect(() => {
    setAlumnos(alumnosIniciales);
  }, [alumnosIniciales]);

  // Filtrar listado
  const alumnosFiltrados = alumnos.filter((alumno) => {
    const coincideBusqueda =
      alumno.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      alumno.apellidos.toLowerCase().includes(busqueda.toLowerCase()) ||
      (alumno.email && alumno.email.toLowerCase().includes(busqueda.toLowerCase()));

    const coincideFiltro = filtroPago === 'todos' || alumno.estado_pago === filtroPago;

    return coincideBusqueda && coincideFiltro;
  });

  // Abrir modal para crear
  const abrirCrear = () => {
    setAlumnoEditando(null);
    setNombre('');
    setApellidos('');
    setEmail('');
    setTelefono('');
    setErrorForm(null);
    setModalAbierto(true);
  };

  // Abrir modal para editar
  const abrirEditar = (alumno: Alumno) => {
    setAlumnoEditando(alumno);
    setNombre(alumno.nombre);
    setApellidos(alumno.apellidos);
    setEmail(alumno.email || '');
    setTelefono(alumno.telefono_responsable);
    setErrorForm(null);
    setModalAbierto(true);
  };

  // Guardar formulario (Crear o Editar)
  const manejarGuardar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre || !apellidos || !telefono) {
      setErrorForm('Por favor, completa los campos requeridos (nombre, apellidos y teléfono).');
      return;
    }

    setCargandoForm(true);
    setErrorForm(null);

    try {
      if (alumnoEditando) {
        // Editar
        const resultado = await actualizarAlumno(alumnoEditando.id, {
          nombre,
          apellidos,
          email,
          telefono_responsable: telefono,
        });

        if (resultado.exito) {
          setAlumnos(
            alumnos.map((a) =>
              a.id === alumnoEditando.id
                ? { ...a, nombre, apellidos, email: email || null, telefono_responsable: telefono }
                : a
            )
          );
          setModalAbierto(false);
        } else {
          setErrorForm(resultado.mensaje || 'Error al actualizar el alumno.');
        }
      } else {
        // Crear
        const resultado = await crearAlumno({
          nombre,
          apellidos,
          email,
          telefono_responsable: telefono,
        });

        if (resultado.exito) {
          // Recargar de la base de datos o añadir optimísticamente.
          // Para asegurar que los IDs de BD se carguen, es más seguro refrescar, 
          // pero agregamos una recarga simple o forzamos recarga de página:
          window.location.reload();
        } else {
          setErrorForm(resultado.mensaje || 'Error al guardar el alumno.');
        }
      }
    } catch (err) {
      setErrorForm('Error de red al guardar.');
    } finally {
      setCargandoForm(false);
    }
  };

  // Alternar estado de pago (Admin)
  const alternarEstadoPago = async (alumno: Alumno) => {
    if (rolUsuario !== 'administrador') return;

    const nuevoEstado: EstadoPagoAlumno = alumno.estado_pago === 'pagado' ? 'impago' : 'pagado';
    
    // Cambiar localmente optimísticamente
    setAlumnos(
      alumnos.map((a) => (a.id === alumno.id ? { ...a, estado_pago: nuevoEstado } : a))
    );

    const resultado = await cambiarEstadoPagoAlumno(alumno.id, nuevoEstado);
    if (!resultado.exito) {
      alert('Error al actualizar el pago en el servidor: ' + resultado.mensaje);
      // Revertir
      setAlumnos(
        alumnos.map((a) => (a.id === alumno.id ? { ...a, estado_pago: alumno.estado_pago } : a))
      );
    }
  };

  // Borrado lógico (Admin)
  const manejarEliminar = async (alumno: Alumno) => {
    if (rolUsuario !== 'administrador') return;

    if (
      confirm(
        `¿Estás seguro de que deseas eliminar a ${alumno.nombre} ${alumno.apellidos}?\nEsta acción preservará los datos históricos (asistencia) pero lo removerá de la lista activa.`
      )
    ) {
      const resultado = await eliminarAlumnoLogico(alumno.id);
      if (resultado.exito) {
        setAlumnos(alumnos.filter((a) => a.id !== alumno.id));
      } else {
        alert('Error al eliminar: ' + resultado.mensaje);
      }
    }
  };

  return (
    <div className="space-y-4">
      {/* Controles de Búsqueda y Filtros */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white/40 dark:bg-slate-900/20 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80 backdrop-blur-md">
        
        {/* Input de búsqueda */}
        <div className="relative w-full sm:max-w-xs">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nombre o correo..."
            className="pl-10 pr-4 py-2 w-full text-sm rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>

        {/* Filtro de Pago + Añadir Alumno */}
        <div className="flex w-full sm:w-auto items-center justify-end gap-3 shrink-0">
          <div className="flex rounded-lg bg-slate-100 p-0.5 dark:bg-slate-800/80 text-[11px] font-bold">
            <button
              onClick={() => setFiltroPago('todos')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                filtroPago === 'todos'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Todos
            </button>
            <button
              onClick={() => setFiltroPago('pagado')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                filtroPago === 'pagado'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Al día
            </button>
            <button
              onClick={() => setFiltroPago('impago')}
              className={`px-3 py-1.5 rounded-md transition-all ${
                filtroPago === 'impago'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-slate-100'
                  : 'text-slate-500 hover:text-slate-950 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Impagos
            </button>
          </div>

          {rolUsuario === 'administrador' && (
            <Boton
              onClick={abrirCrear}
              className="flex items-center space-x-1.5 text-xs font-bold py-2 rounded-xl"
            >
              <UserPlus className="w-4 h-4" />
              <span>Añadir</span>
            </Boton>
          )}
        </div>
      </div>

      {/* Listado en Tabla */}
      {alumnosFiltrados.length === 0 ? (
        <Tarjeta className="p-10 text-center text-slate-500 dark:text-slate-400">
          <Search className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <p className="font-semibold text-sm">No se encontraron alumnos.</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Prueba ajustando la búsqueda o el filtro.</p>
        </Tarjeta>
      ) : (
        <Tabla>
          <TablaCabecera>
            <TablaFila>
              <TablaCabeceraCelda>Nombre y Apellidos</TablaCabeceraCelda>
              <TablaCabeceraCelda className="hidden md:table-cell">Contacto</TablaCabeceraCelda>
              <TablaCabeceraCelda>Estado de Pago</TablaCabeceraCelda>
              {rolUsuario === 'administrador' && (
                <TablaCabeceraCelda className="text-right">Acciones</TablaCabeceraCelda>
              )}
            </TablaFila>
          </TablaCabecera>
          <TablaCuerpo>
            {alumnosFiltrados.map((alumno) => (
              <TablaFila key={alumno.id}>
                <TablaCelda className="font-bold">
                  {alumno.apellidos}, {alumno.nombre}
                </TablaCelda>
                <TablaCelda className="hidden md:table-cell">
                  <div className="space-y-0.5">
                    {alumno.email && (
                      <span className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400">
                        <Mail className="w-3.5 h-3.5 text-slate-400" />
                        <span>{alumno.email}</span>
                      </span>
                    )}
                    <span className="flex items-center space-x-1 text-xs text-slate-500 dark:text-slate-400">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      <span>{alumno.telefono_responsable}</span>
                    </span>
                  </div>
                </TablaCelda>
                <TablaCelda>
                  <button
                    onClick={() => alternarEstadoPago(alumno)}
                    disabled={rolUsuario !== 'administrador'}
                    className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-bold transition-all border ${
                      alumno.estado_pago === 'pagado'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                        : 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                    } ${rolUsuario === 'administrador' ? 'hover:scale-[1.03] cursor-pointer' : 'cursor-default'}`}
                    title={rolUsuario === 'administrador' ? 'Hacer clic para alternar estado de pago' : undefined}
                  >
                    <CircleDot className="w-3 h-3 fill-current" />
                    <span className="capitalize">{alumno.estado_pago === 'pagado' ? 'Al día' : 'Impago'}</span>
                  </button>
                </TablaCelda>
                {rolUsuario === 'administrador' && (
                  <TablaCelda className="text-right">
                    <div className="flex items-center justify-end space-x-1.5">
                      <Boton
                        variante="fantasma"
                        tamanio="icono"
                        className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                        onClick={() => abrirEditar(alumno)}
                      >
                        <Edit2 className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                      </Boton>
                      <Boton
                        variante="fantasma"
                        tamanio="icono"
                        className="w-8 h-8 rounded-lg hover:bg-red-50 dark:hover:bg-red-950/30 group"
                        onClick={() => manejarEliminar(alumno)}
                      >
                        <Trash2 className="w-3.5 h-3.5 text-slate-600 group-hover:text-red-500 dark:text-slate-400" />
                      </Boton>
                    </div>
                  </TablaCelda>
                )}
              </TablaFila>
            ))}
          </TablaCuerpo>
        </Tabla>
      )}

      {/* Modal único para Crear / Editar Alumno (Admin) */}
      <Dialogo
        abierto={modalAbierto}
        alCerrar={() => setModalAbierto(false)}
        titulo={alumnoEditando ? 'Editar Alumno' : 'Registrar Nuevo Alumno'}
        descripcion={
          alumnoEditando
            ? 'Modifica los datos del estudiante.'
            : 'Introduce la información del nuevo estudiante para agregarlo a la academia.'
        }
      >
        <form onSubmit={manejarGuardar} className="space-y-4 pt-2">
          {errorForm && (
            <div className="p-3 text-xs rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 font-semibold">
              {errorForm}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <Entrada
              etiqueta="Nombre *"
              placeholder="Ej: Manuel"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              disabled={cargandoForm}
            />
            <Entrada
              etiqueta="Apellidos *"
              placeholder="Ej: García Pérez"
              value={apellidos}
              onChange={(e) => setApellidos(e.target.value)}
              required
              disabled={cargandoForm}
            />
          </div>

          <Entrada
            etiqueta="Correo Electrónico"
            type="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={cargandoForm}
          />

          <Entrada
            etiqueta="Teléfono Responsable * (WhatsApp)"
            placeholder="Ej: +34600123456"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            required
            disabled={cargandoForm}
          />

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-50 dark:border-slate-800">
            <Boton
              type="button"
              variante="fantasma"
              onClick={() => setModalAbierto(false)}
              disabled={cargandoForm}
            >
              Cancelar
            </Boton>
            <Boton type="submit" cargando={cargandoForm}>
              {alumnoEditando ? 'Guardar Cambios' : 'Registrar Alumno'}
            </Boton>
          </div>
        </form>
      </Dialogo>
    </div>
  );
}
