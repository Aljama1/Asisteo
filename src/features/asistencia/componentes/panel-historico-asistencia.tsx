'use client';

import * as React from 'react';
import { RegistroAsistencia, Clase, RolUsuario } from '@/tipos/base-datos';
import { obtenerHistoricoAsistencias } from '../acciones';
import { Tabla, TablaCabecera, TablaCuerpo, TablaFila, TablaCabeceraCelda, TablaCelda } from '@/components/ui/tabla';
import { Tarjeta, TarjetaContenido } from '@/components/ui/tarjeta';
import { Boton } from '@/components/ui/boton';
import { Search, Calendar, Filter, MessageSquare } from 'lucide-react';

interface RegistroHistoricoExtendido extends RegistroAsistencia {
  alumno_nombre: string;
  alumno_apellidos: string;
  clase_nombre: string;
}

interface PanelHistoricoAsistenciaProps {
  registrosIniciales: RegistroHistoricoExtendido[];
  clasesActivas: Clase[];
  rolUsuario: RolUsuario;
}

export function PanelHistoricoAsistencia({
  registrosIniciales,
  clasesActivas,
  rolUsuario,
}: PanelHistoricoAsistenciaProps) {
  const [registros, setRegistros] = React.useState<RegistroHistoricoExtendido[]>(registrosIniciales);
  const [cargando, setCargando] = React.useState(false);

  // Estados de filtros
  const [claseId, setClaseId] = React.useState('');
  const [busqueda, setBusqueda] = React.useState('');
  
  // Rango de fechas por defecto: últimos 30 días
  const obtenerFechaFormat = (d: Date) => {
    const anio = d.getFullYear();
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const dia = String(d.getDate()).padStart(2, '0');
    return `${anio}-${mes}-${dia}`;
  };

  const hoy = new Date();
  const hace30Dias = new Date();
  hace30Dias.setDate(hoy.getDate() - 30);

  const [fechaInicio, setFechaInicio] = React.useState(obtenerFechaFormat(hace30Dias));
  const [fechaFin, setFechaFin] = React.useState(obtenerFechaFormat(hoy));

  // Cargar registros al presionar "Filtrar" o cambiar filtros clave
  const aplicarFiltros = async () => {
    setCargando(true);
    try {
      const res = await obtenerHistoricoAsistencias({
        claseId: claseId || undefined,
        fechaInicio: fechaInicio || undefined,
        fechaFin: fechaFin || undefined,
      });
      setRegistros(res.registros as RegistroHistoricoExtendido[]);
    } catch (error) {
      console.error(error);
      alert('Error al recargar el historial.');
    } finally {
      setCargando(false);
    }
  };

  // Filtrado local por nombre de alumno
  const registrosFiltrados = registros.filter((reg) => {
    const nombreCompleto = `${reg.alumno_nombre} ${reg.alumno_apellidos}`.toLowerCase();
    return nombreCompleto.includes(busqueda.toLowerCase());
  });

  // Re-notificar por WhatsApp
  const reenviarAlertaWhatsApp = (reg: RegistroHistoricoExtendido) => {
    // Si la tabla no tiene el teléfono del alumno, lo buscamos en los datos cargados o usamos placeholder
    // Para simplificar, le pedimos al usuario verificar el número, 
    // pero idealmente como el alumno_id es clave, en una BD real el perfil tiene el teléfono
    // En este listado extendido, no incluimos el teléfono directamente en el query extendido de la tabla
    // pero podemos obtenerlo consultando la API o asumiendo el enlace. 
    // Para un MVP robusto, informamos que se hace desde el panel de pase de lista directo 
    // o abrimos WhatsApp si el backend nos devolviera el dato. 
    // Vamos a añadir una alerta o simulación si el registro no lo tiene, pero en la BD tenemos el número de teléfono del alumno
    // Modifiquemos el query de asistencia.ts para traer el teléfono también: 
    // En asistencia.ts, traemos `alumno:alumnos(nombre, apellidos, telefono_responsable)`.
    // Así que item.alumno.telefono_responsable está disponible!
    const telefono = (reg as any).alumno?.telefono_responsable;
    if (!telefono) {
      alert('No se pudo encontrar el teléfono de este alumno.');
      return;
    }

    const prefijoTelefono = telefono.startsWith('+') ? telefono.replace('+', '') : '34' + telefono;
    const fechaLegible = new Date(reg.fecha).toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
    
    const mensaje = `Hola, le informamos que ${reg.alumno_nombre} ${reg.alumno_apellidos} no asistió a la clase de "${reg.clase_nombre}" el día ${fechaLegible}. Un saludo de la dirección.`;
    const url = `https://web.whatsapp.com/send?phone=${prefijoTelefono}&text=${encodeURIComponent(mensaje)}`;
    window.open(url, '_blank');
  };

  return (
    <div className="space-y-4">
      
      {/* Controles de Filtros Avanzados */}
      <Tarjeta className="border border-slate-100 dark:border-slate-800/80 bg-white/40 dark:bg-slate-900/20 backdrop-blur-md">
        <TarjetaContenido className="p-4">
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-5 items-end">
            
            {/* Buscador */}
            <div className="flex flex-col space-y-1.5 md:col-span-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Buscar Alumno
              </label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Escribe el nombre..."
                  className="pl-9 pr-4 py-2 w-full text-sm rounded-xl border border-slate-200 bg-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                />
              </div>
            </div>

            {/* Grupo/Clase */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Grupo
              </label>
              <select
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                value={claseId}
                onChange={(e) => setClaseId(e.target.value)}
              >
                <option value="">Todos los grupos</option>
                {clasesActivas.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Fecha Inicio */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Desde
              </label>
              <input
                type="date"
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                value={fechaInicio}
                onChange={(e) => setFechaInicio(e.target.value)}
              />
            </div>

            {/* Fecha Fin */}
            <div className="flex flex-col space-y-1.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Hasta
              </label>
              <input
                type="date"
                className="flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
                value={fechaFin}
                onChange={(e) => setFechaFin(e.target.value)}
              />
            </div>

          </div>

          <div className="flex justify-end mt-4 border-t border-slate-50 dark:border-slate-800/50 pt-3">
            <Boton onClick={aplicarFiltros} cargando={cargando} className="flex items-center space-x-1.5 text-xs font-bold rounded-xl py-2 px-4">
              <Filter className="w-3.5 h-3.5" />
              <span>Filtrar Historial</span>
            </Boton>
          </div>
        </TarjetaContenido>
      </Tarjeta>

      {/* Listado en Tabla */}
      {cargando ? (
        <div className="text-center py-12 text-sm text-slate-400 font-semibold animate-pulse">
          Cargando registros históricos...
        </div>
      ) : registrosFiltrados.length === 0 ? (
        <Tarjeta className="p-10 text-center text-slate-500 dark:text-slate-400">
          <Calendar className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
          <p className="font-semibold text-sm">No hay registros para este período.</p>
          <p className="text-xs text-slate-400 dark:text-slate-500">Prueba cambiando las fechas o el filtro de grupo.</p>
        </Tarjeta>
      ) : (
        <Tabla>
          <TablaCabecera>
            <TablaFila>
              <TablaCabeceraCelda>Fecha</TablaCabeceraCelda>
              <TablaCabeceraCelda>Alumno</TablaCabeceraCelda>
              <TablaCabeceraCelda className="hidden sm:table-cell">Grupo / Horario</TablaCabeceraCelda>
              <TablaCabeceraCelda>Estado</TablaCabeceraCelda>
              <TablaCabeceraCelda className="text-right">Notificación</TablaCabeceraCelda>
            </TablaFila>
          </TablaCabecera>
          <TablaCuerpo>
            {registrosFiltrados.map((reg) => (
              <TablaFila key={reg.id}>
                <TablaCelda className="font-bold text-xs">
                  {new Date(reg.fecha).toLocaleDateString('es-ES', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  })}
                </TablaCelda>
                <TablaCelda className="text-xs">
                  {reg.alumno_apellidos}, {reg.alumno_nombre}
                </TablaCelda>
                <TablaCelda className="hidden sm:table-cell text-xs text-slate-500 dark:text-slate-400 font-medium">
                  {reg.clase_nombre}
                </TablaCelda>
                <TablaCelda>
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider ${
                      reg.estado === 'presente'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                        : reg.estado === 'ausente'
                        ? 'bg-red-50 text-red-700 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30'
                        : 'bg-amber-50 text-amber-700 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30'
                    }`}
                  >
                    {reg.estado}
                  </span>
                </TablaCelda>
                <TablaCelda className="text-right">
                  {reg.estado === 'ausente' ? (
                    <Boton
                      variante="fantasma"
                      tamanio="icono"
                      className="w-8 h-8 rounded-lg hover:bg-emerald-50 dark:hover:bg-emerald-950/20"
                      onClick={() => reenviarAlertaWhatsApp(reg)}
                      title="Enviar alerta WhatsApp por inasistencia"
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 fill-current" />
                    </Boton>
                  ) : (
                    <span className="text-xs text-slate-300 dark:text-slate-700 font-bold">-</span>
                  )}
                </TablaCelda>
              </TablaFila>
            ))}
          </TablaCuerpo>
        </Tabla>
      )}
    </div>
  );
}
