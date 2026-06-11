'use client';

import * as React from 'react';
import { Clase, Alumno, Usuario, RolUsuario, EstadoAsistencia } from '@/tipos/base-datos';
import {
  crearClase,
  actualizarClase,
  eliminarClase,
} from '../acciones';
import {
  obtenerAlumnosInscritosEnClase,
  inscribirAlumnoEnClase,
  desinscribirAlumnoDeClase,
} from '@/features/alumnos/acciones';
import {
  obtenerAsistenciaDeClaseEnFecha,
  guardarAsistencias,
} from '@/features/asistencia/acciones';
import { Tarjeta, TarjetaCabecera, TarjetaTitulo, TarjetaDescripcion, TarjetaContenido } from '@/components/ui/tarjeta';
import { Tabla, TablaCabecera, TablaCuerpo, TablaFila, TablaCabeceraCelda, TablaCelda } from '@/components/ui/tabla';
import { Boton } from '@/components/ui/boton';
import { Entrada } from '@/components/ui/entrada';
import { Seleccion } from '@/components/ui/seleccion';
import { Dialogo } from '@/components/ui/dialogo';
import {
  Plus,
  BookOpen,
  Calendar,
  Users,
  Edit2,
  Trash2,
  UserCheck,
  ClipboardList,
  CheckCircle,
  XCircle,
  AlertCircle,
  MessageSquare,
  ArrowRight,
  UserX,
} from 'lucide-react';

interface ClasesListadoYPanelProps {
  clasesIniciales: Clase[];
  alumnosActivos: Alumno[];
  profesoresActivos: Usuario[];
  rolUsuario: RolUsuario;
}

export function ClasesListadoYPanel({
  clasesIniciales,
  alumnosActivos,
  profesoresActivos,
  rolUsuario,
}: ClasesListadoYPanelProps) {
  const [clases, setClases] = React.useState<Clase[]>(clasesIniciales);
  const [claseSeleccionada, setClaseSeleccionada] = React.useState<Clase | null>(null);
  
  // Inscritos y carga
  const [alumnosInscritos, setAlumnosInscritos] = React.useState<Alumno[]>([]);
  const [cargandoAlumnos, setCargandoAlumnos] = React.useState(false);

  // Modales
  const [modalClaseAbierto, setModalClaseAbierto] = React.useState(false);
  const [claseEditando, setClaseEditando] = React.useState<Clase | null>(null);
  
  const [modalAsistenciaAbierto, setModalAsistenciaAbierto] = React.useState(false);

  // Formulario Clase
  const [nombreClase, setNombreClase] = React.useState('');
  const [descripcionClase, setDescripcionClase] = React.useState('');
  const [horarioClase, setHorarioClase] = React.useState('');
  const [profesorIdClase, setProfesorIdClase] = React.useState('');
  const [cargandoFormClase, setCargandoFormClase] = React.useState(false);
  const [errorFormClase, setErrorFormClase] = React.useState<string | null>(null);

  // Formulario Inscripción
  const [alumnoSeleccionadoId, setAlumnoSeleccionadoId] = React.useState('');

  // Formulario Asistencia
  // Formatear fecha de hoy a YYYY-MM-DD en hora local
  const obtenerFechaLocalHoy = () => {
    const d = new Date();
    const anio = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  };
  const [fechaAsistencia, setFechaAsistencia] = React.useState(obtenerFechaLocalHoy());
  const [estadosAsistencia, setEstadosAsistencia] = React.useState<Record<string, EstadoAsistencia>>({});
  const [cargandoAsistencia, setCargandoAsistencia] = React.useState(false);

  // Cargar alumnos inscritos al seleccionar una clase
  React.useEffect(() => {
    if (claseSeleccionada) {
      cargarInscritos(claseSeleccionada.id);
    } else {
      setAlumnosInscritos([]);
    }
  }, [claseSeleccionada]);

  // Cargar asistencias grabadas si cambia la fecha o la clase en el modal de pasar lista
  React.useEffect(() => {
    if (modalAsistenciaAbierto && claseSeleccionada) {
      cargarAsistenciaGuardada(claseSeleccionada.id, fechaAsistencia);
    }
  }, [modalAsistenciaAbierto, fechaAsistencia, claseSeleccionada]);

  const cargarInscritos = async (claseId: string) => {
    setCargandoAlumnos(true);
    try {
      const { alumnos } = await obtenerAlumnosInscritosEnClase(claseId);
      setAlumnosInscritos(alumnos);
    } catch (error) {
      console.error(error);
    } finally {
      setCargandoAlumnos(false);
    }
  };

  const cargarAsistenciaGuardada = async (claseId: string, fecha: string) => {
    setCargandoAsistencia(true);
    try {
      const { registros } = await obtenerAsistenciaDeClaseEnFecha(claseId, fecha);
      const mapeo: Record<string, EstadoAsistencia> = {};
      
      // Mapear los registros existentes
      registros.forEach((r) => {
        mapeo[r.alumno_id] = r.estado;
      });

      // Rellenar por defecto con 'presente' a los alumnos que no tengan registro guardado
      alumnosInscritos.forEach((a) => {
        if (!mapeo[a.id]) {
          mapeo[a.id] = 'presente';
        }
      });

      setEstadosAsistencia(mapeo);
    } catch (error) {
      console.error(error);
    } finally {
      setCargandoAsistencia(false);
    }
  };

  // Abrir modal clase para crear
  const abrirCrearClase = () => {
    setClaseEditando(null);
    setNombreClase('');
    setDescripcionClase('');
    setHorarioClase('');
    setProfesorIdClase(profesoresActivos[0]?.id || '');
    setErrorFormClase(null);
    setModalClaseAbierto(true);
  };

  // Abrir modal clase para editar
  const abrirEditarClase = (clase: Clase) => {
    setClaseEditando(clase);
    setNombreClase(clase.nombre);
    setDescripcionClase(clase.descripcion || '');
    setHorarioClase(clase.horario);
    setProfesorIdClase(clase.profesor_id);
    setErrorFormClase(null);
    setModalClaseAbierto(true);
  };

  // Guardar clase (Crear/Editar)
  const manejarGuardarClase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreClase || !horarioClase || !profesorIdClase) {
      setErrorFormClase('Por favor, completa los campos obligatorios.');
      return;
    }

    setCargandoFormClase(true);
    setErrorFormClase(null);

    try {
      if (claseEditando) {
        const res = await actualizarClase(claseEditando.id, {
          nombre: nombreClase,
          descripcion: descripcionClase,
          horario: horarioClase,
          profesor_id: profesorIdClase,
        });

        if (res.exito) {
          setClases(
            clases.map((c) =>
              c.id === claseEditando.id
                ? { ...c, nombre: nombreClase, descripcion: descripcionClase, horario: horarioClase, profesor_id: profesorIdClase }
                : c
            )
          );
          setClaseSeleccionada(null);
          setModalClaseAbierto(false);
        } else {
          setErrorFormClase(res.mensaje || 'Error al actualizar clase.');
        }
      } else {
        const res = await crearClase({
          nombre: nombreClase,
          descripcion: descripcionClase,
          horario: horarioClase,
          profesor_id: profesorIdClase,
        });

        if (res.exito) {
          window.location.reload();
        } else {
          setErrorFormClase(res.mensaje || 'Error al crear la clase.');
        }
      }
    } catch (err) {
      setErrorFormClase('Error de red.');
    } finally {
      setCargandoFormClase(false);
    }
  };

  // Eliminar clase
  const manejarEliminarClase = async (clase: Clase) => {
    if (rolUsuario !== 'administrador') return;
    if (confirm(`¿Eliminar definitivamente la clase "${clase.nombre}"?\nEsta acción es irreversible y borrará los históricos de asistencia vinculados.`)) {
      const res = await eliminarClase(clase.id);
      if (res.exito) {
        setClases(clases.filter((c) => c.id !== clase.id));
        setClaseSeleccionada(null);
      } else {
        alert('Error al eliminar: ' + res.mensaje);
      }
    }
  };

  // Inscribir alumno
  const manejarInscribir = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claseSeleccionada || !alumnoSeleccionadoId) return;

    const res = await inscribirAlumnoEnClase(alumnoSeleccionadoId, claseSeleccionada.id);
    if (res.exito) {
      setAlumnoSeleccionadoId('');
      cargarInscritos(claseSeleccionada.id);
    } else {
      alert(res.mensaje);
    }
  };

  // Desinscribir alumno
  const manejarDesinscribir = async (alumno: Alumno) => {
    if (!claseSeleccionada) return;
    if (confirm(`¿Desinscribir a ${alumno.nombre} de la clase?`)) {
      const res = await desinscribirAlumnoDeClase(alumno.id, claseSeleccionada.id);
      if (res.exito) {
        cargarInscritos(claseSeleccionada.id);
      } else {
        alert(res.mensaje);
      }
    }
  };

  // Cambiar estado de asistencia en memoria
  const cambiarEstadoAsistencia = (alumnoId: string, estado: EstadoAsistencia) => {
    setEstadosAsistencia((prev) => ({
      ...prev,
      [alumnoId]: estado,
    }));
  };

  // Guardar asistencia
  const manejarGuardarAsistencia = async () => {
    if (!claseSeleccionada) return;

    setCargandoAsistencia(true);
    const registrosMapeados = Object.entries(estadosAsistencia).map(([alumnoId, estado]) => ({
      alumnoId,
      estado,
    }));

    try {
      const res = await guardarAsistencias(claseSeleccionada.id, fechaAsistencia, registrosMapeados);
      if (res.exito) {
        setModalAsistenciaAbierto(false);
        alert('Asistencia guardada con éxito.');
      } else {
        alert(res.mensaje || 'Error al guardar la asistencia.');
      }
    } catch (error) {
      alert('Error de red.');
    } finally {
      setCargandoAsistencia(false);
    }
  };

  // Abrir modal de asistencia
  const abrirPaseLista = () => {
    if (alumnosInscritos.length === 0) {
      alert('No puedes pasar lista sin alumnos inscritos en esta clase.');
      return;
    }
    
    // Inicializar estados de asistencia
    const inicial: Record<string, EstadoAsistencia> = {};
    alumnosInscritos.forEach((a) => {
      inicial[a.id] = 'presente';
    });
    setEstadosAsistencia(inicial);
    setFechaAsistencia(obtenerFechaLocalHoy());
    setModalAsistenciaAbierto(true);
  };

  // Generar enlace de aviso por WhatsApp
  const abrirWhatsAppWeb = (alumno: Alumno) => {
    if (!claseSeleccionada) return;
    
    const prefijoTelefono = alumno.telefono_responsable.startsWith('+') 
      ? alumno.telefono_responsable.replace('+', '') 
      : '34' + alumno.telefono_responsable; // Por defecto código de España si no está

    // Texto en español para la ausencia
    const fechaLegible = new Date(fechaAsistencia).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    const mensaje = `Hola, le informamos que ${alumno.nombre} ${alumno.apellidos} no ha asistido a la clase de "${claseSeleccionada.nombre}" hoy ${fechaLegible}. Un saludo afectuoso de la dirección.`;
    const url = `https://web.whatsapp.com/send?phone=${prefijoTelefono}&text=${encodeURIComponent(mensaje)}`;
    
    window.open(url, '_blank');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      
      {/* SECCIÓN 1: Listado de Clases */}
      <div className="lg:col-span-1 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Lista de Grupos
          </h3>
          {rolUsuario === 'administrador' && (
            <Boton onClick={abrirCrearClase} className="flex items-center space-x-1 py-1 px-3 text-xs font-bold rounded-lg">
              <Plus className="w-3.5 h-3.5" />
              <span>Nueva</span>
            </Boton>
          )}
        </div>

        <div className="space-y-3 max-h-[75vh] overflow-y-auto pr-1">
          {clases.length === 0 ? (
            <Tarjeta className="p-8 text-center text-slate-500 dark:text-slate-400">
              <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="text-xs font-bold uppercase tracking-wider">Sin clases</p>
            </Tarjeta>
          ) : (
            clases.map((clase) => (
              <button
                key={clase.id}
                onClick={() => setClaseSeleccionada(clase)}
                className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 focus:outline-none ${
                  claseSeleccionada?.id === clase.id
                    ? 'border-blue-500 bg-blue-500/5 shadow-md shadow-blue-500/5'
                    : 'border-slate-100 dark:border-slate-800/80 bg-white hover:border-slate-300 dark:bg-slate-900/30'
                }`}
              >
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate pr-2">
                    {clase.nombre}
                  </h4>
                  {rolUsuario === 'administrador' && (
                    <div className="flex items-center space-x-1 opacity-60 hover:opacity-100" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => abrirEditarClase(clase)}
                        className="p-1 hover:text-blue-500 dark:hover:text-blue-400"
                        title="Editar clase"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => manejarEliminarClase(clase)}
                        className="p-1 hover:text-red-500"
                        title="Eliminar clase"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 block mt-1.5 uppercase tracking-wide">
                  {clase.horario}
                </span>
              </button>
            ))
          )}
        </div>
      </div>

      {/* SECCIÓN 2: Detalle de Clase Seleccionada */}
      <div className="lg:col-span-2 space-y-4">
        {claseSeleccionada ? (
          <Tarjeta className="h-full">
            <TarjetaCabecera className="border-b border-slate-100 dark:border-slate-800/80 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <TarjetaTitulo className="text-xl font-extrabold">{claseSeleccionada.nombre}</TarjetaTitulo>
                  <TarjetaDescripcion className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5 uppercase tracking-wider">
                    {claseSeleccionada.horario}
                  </TarjetaDescripcion>
                </div>

                <Boton
                  onClick={abrirPaseLista}
                  variante="primario"
                  className="flex items-center space-x-1.5 text-xs font-bold rounded-xl self-start sm:self-center"
                >
                  <ClipboardList className="w-4 h-4" />
                  <span>Pasar Lista</span>
                </Boton>
              </div>
            </TarjetaCabecera>
            <TarjetaContenido className="pt-6 space-y-6">
              
              {/* Formulario de inscripción (Solo Admin) */}
              {rolUsuario === 'administrador' && (
                <div className="space-y-3 bg-slate-50 dark:bg-slate-800/15 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Inscribir Alumno en este Grupo
                  </h5>
                  <form onSubmit={manejarInscribir} className="flex flex-col sm:flex-row gap-3">
                    <div className="flex-1">
                      <select
                        className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                        value={alumnoSeleccionadoId}
                        onChange={(e) => setAlumnoSeleccionadoId(e.target.value)}
                        required
                      >
                        <option value="">-- Seleccionar Alumno --</option>
                        {alumnosActivos
                          .filter((alumno) => !alumnosInscritos.some((i) => i.id === alumno.id))
                          .map((alumno) => (
                            <option key={alumno.id} value={alumno.id}>
                              {alumno.apellidos}, {alumno.nombre}
                            </option>
                          ))}
                      </select>
                    </div>
                    <Boton type="submit" tamanio="pequeno" className="h-10 px-4 shrink-0 rounded-xl">
                      Inscribir
                    </Boton>
                  </form>
                </div>
              )}

              {/* Listado de inscritos */}
              <div className="space-y-3">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Alumnos Inscritos ({alumnosInscritos.length})</span>
                </h5>

                {cargandoAlumnos ? (
                  <div className="text-center py-6 text-sm text-slate-400 font-medium">
                    Cargando alumnos...
                  </div>
                ) : alumnosInscritos.length === 0 ? (
                  <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400 dark:text-slate-500 font-semibold">
                    No hay alumnos inscritos en este grupo.
                  </div>
                ) : (
                  <Tabla>
                    <TablaCabecera>
                      <TablaFila>
                        <TablaCabeceraCelda>Nombre</TablaCabeceraCelda>
                        <TablaCabeceraCelda className="hidden sm:table-cell">WhatsApp</TablaCabeceraCelda>
                        {rolUsuario === 'administrador' && (
                          <TablaCabeceraCelda className="text-right">Remover</TablaCabeceraCelda>
                        )}
                      </TablaFila>
                    </TablaCabecera>
                    <TablaCuerpo>
                      {alumnosInscritos.map((alumno) => (
                        <TablaFila key={alumno.id}>
                          <TablaCelda className="font-bold text-xs">{alumno.apellidos}, {alumno.nombre}</TablaCelda>
                          <TablaCelda className="hidden sm:table-cell text-xs text-slate-500 dark:text-slate-400">
                            {alumno.telefono_responsable}
                          </TablaCelda>
                          {rolUsuario === 'administrador' && (
                            <TablaCelda className="text-right">
                              <Boton
                                variante="fantasma"
                                tamanio="icono"
                                onClick={() => manejarDesinscribir(alumno)}
                                className="w-8 h-8 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg"
                                title="Desinscribir de la clase"
                              >
                                <UserX className="w-3.5 h-3.5" />
                              </Boton>
                            </TablaCelda>
                          )}
                        </TablaFila>
                      ))}
                    </TablaCuerpo>
                  </Tabla>
                )}
              </div>

            </TarjetaContenido>
          </Tarjeta>
        ) : (
          <Tarjeta className="flex flex-col items-center justify-center p-12 text-center h-[50vh] text-slate-500 dark:text-slate-400">
            <BookOpen className="w-16 h-16 text-slate-200 dark:text-slate-800 mb-4 animate-pulse" />
            <h4 className="font-extrabold text-sm text-slate-700 dark:text-slate-300">
              Ninguna Clase Seleccionada
            </h4>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-1 max-w-[280px]">
              Elige una clase de la barra lateral para gestionar sus alumnos o pasar lista.
            </p>
          </Tarjeta>
        )}
      </div>

      {/* MODAL: Crear/Editar Clase (Admin) */}
      <Dialogo
        abierto={modalClaseAbierto}
        alCerrar={() => setModalClaseAbierto(false)}
        titulo={claseEditando ? 'Editar Clase' : 'Crear Nueva Clase'}
        descripcion="Establece los datos principales y el profesor encargado del grupo."
      >
        <form onSubmit={manejarGuardarClase} className="space-y-4 pt-2">
          {errorFormClase && (
            <div className="p-3 text-xs rounded-xl bg-red-50 dark:bg-red-950/20 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/40 font-semibold">
              {errorFormClase}
            </div>
          )}

          <Entrada
            etiqueta="Nombre del Grupo *"
            placeholder="Ej: Piano Iniciación A"
            value={nombreClase}
            onChange={(e) => setNombreClase(e.target.value)}
            required
            disabled={cargandoFormClase}
          />

          <Entrada
            etiqueta="Horario *"
            placeholder="Ej: Lunes y Miércoles 16:00 - 17:30"
            value={horarioClase}
            onChange={(e) => setHorarioClase(e.target.value)}
            required
            disabled={cargandoFormClase}
          />

          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Profesor Asignado *
            </label>
            <select
              className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              value={profesorIdClase}
              onChange={(e) => setProfesorIdClase(e.target.value)}
              required
              disabled={cargandoFormClase}
            >
              {profesoresActivos.length === 0 ? (
                <option value="">No hay profesores registrados</option>
              ) : (
                profesoresActivos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre} ({p.email})
                  </option>
                ))
              )}
            </select>
          </div>

          <div className="flex flex-col space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Descripción
            </label>
            <textarea
              className="flex min-h-[80px] w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              placeholder="Detalles sobre el temario, nivel, aula, etc."
              value={descripcionClase}
              onChange={(e) => setDescripcionClase(e.target.value)}
              disabled={cargandoFormClase}
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-50 dark:border-slate-800">
            <Boton
              type="button"
              variante="fantasma"
              onClick={() => setModalClaseAbierto(false)}
              disabled={cargandoFormClase}
            >
              Cancelar
            </Boton>
            <Boton type="submit" cargando={cargandoFormClase}>
              {claseEditando ? 'Guardar Cambios' : 'Crear Clase'}
            </Boton>
          </div>
        </form>
      </Dialogo>

      {/* MODAL: Pase de Lista (Asistencia) */}
      <Dialogo
        abierto={modalAsistenciaAbierto}
        alCerrar={() => setModalAsistenciaAbierto(false)}
        titulo="Control de Asistencia"
        descripcion={claseSeleccionada ? `Pase de lista para el grupo: ${claseSeleccionada.nombre}` : ''}
      >
        <div className="space-y-4 pt-2">
          {/* Picker de fecha */}
          <div className="flex items-center space-x-3 bg-slate-50 dark:bg-slate-800/25 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800/80">
            <Calendar className="w-5 h-5 text-slate-400" />
            <div className="flex-1">
              <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block -mb-0.5">
                Fecha de la Sesión
              </label>
              <input
                type="date"
                className="bg-transparent border-0 font-bold text-slate-800 dark:text-slate-100 text-sm focus:outline-none p-0 h-auto w-full cursor-pointer"
                value={fechaAsistencia}
                onChange={(e) => setFechaAsistencia(e.target.value)}
                required
              />
            </div>
          </div>

          {/* Listado de alumnos con selectores de tres estados */}
          <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
            {cargandoAsistencia ? (
              <div className="text-center py-6 text-sm text-slate-400 font-semibold animate-pulse">
                Cargando registros de fecha...
              </div>
            ) : (
              alumnosInscritos.map((alumno) => {
                const estado = estadosAsistencia[alumno.id] || 'presente';
                return (
                  <div
                    key={alumno.id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-white dark:bg-slate-900/30"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="font-bold text-xs block text-slate-800 dark:text-slate-200 truncate">
                        {alumno.nombre} {alumno.apellidos}
                      </span>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      {/* Botón WhatsApp si está ausente */}
                      {estado === 'ausente' && (
                        <button
                          onClick={() => abrirWhatsAppWeb(alumno)}
                          className="p-1.5 text-emerald-600 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950/20 hover:scale-105 border border-emerald-100 dark:border-emerald-900/30 rounded-lg"
                          title="Enviar aviso de ausencia por WhatsApp"
                        >
                          <MessageSquare className="w-4 h-4 fill-current text-emerald-600" />
                        </button>
                      )}

                      {/* Selector de tres estados */}
                      <div className="flex rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5 text-[10px] font-bold">
                        <button
                          onClick={() => cambiarEstadoAsistencia(alumno.id, 'presente')}
                          className={`px-2 py-1 rounded-md transition-all ${
                            estado === 'presente'
                              ? 'bg-emerald-500 text-white shadow-sm'
                              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                          }`}
                        >
                          Presente
                        </button>
                        <button
                          onClick={() => cambiarEstadoAsistencia(alumno.id, 'ausente')}
                          className={`px-2 py-1 rounded-md transition-all ${
                            estado === 'ausente'
                              ? 'bg-red-500 text-white shadow-sm'
                              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                          }`}
                        >
                          Ausente
                        </button>
                        <button
                          onClick={() => cambiarEstadoAsistencia(alumno.id, 'justificado')}
                          className={`px-2 py-1 rounded-md transition-all ${
                            estado === 'justificado'
                              ? 'bg-amber-500 text-white shadow-sm'
                              : 'text-slate-500 hover:text-slate-800 dark:text-slate-400'
                          }`}
                        >
                          Justificado
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Botones de guardar */}
          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-50 dark:border-slate-800">
            <Boton
              type="button"
              variante="fantasma"
              onClick={() => setModalAsistenciaAbierto(false)}
              disabled={cargandoAsistencia}
            >
              Cancelar
            </Boton>
            <Boton onClick={manejarGuardarAsistencia} cargando={cargandoAsistencia} className="flex items-center space-x-1">
              <span>Guardar Registro</span>
            </Boton>
          </div>
        </div>
      </Dialogo>

    </div>
  );
}
