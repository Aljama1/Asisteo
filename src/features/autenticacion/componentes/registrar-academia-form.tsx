'use client';

import * as React from 'react';
import { registrarAcademiaYAdministrador } from '../acciones';
import { Entrada } from '@/components/ui/entrada';
import { Boton } from '@/components/ui/boton';

interface RegistrarAcademiaFormProps {
  alExito: () => void;
}

export function RegistrarAcademiaForm({ alExito }: RegistrarAcademiaFormProps) {
  const [nombreAcademia, setNombreAcademia] = React.useState('');
  const [nombreAdmin, setNombreAdmin] = React.useState('');
  const [correo, setCorreo] = React.useState('');
  const [contrasenia, setContrasenia] = React.useState('');
  const [cargando, setCargando] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [exitoMsg, setExitoMsg] = React.useState<string | null>(null);

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombreAcademia || !nombreAdmin || !correo || !contrasenia) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    if (contrasenia.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    setCargando(true);
    setError(null);
    setExitoMsg(null);

    try {
      const resultado = await registrarAcademiaYAdministrador(
        nombreAcademia,
        nombreAdmin,
        correo,
        contrasenia
      );

      if (resultado.exito) {
        setExitoMsg(
          '¡Academia registrada con éxito! Te hemos enviado un correo de confirmación de Supabase (o puedes iniciar sesión directamente si la confirmación de email está deshabilitada).'
        );
        // Limpiar campos
        setNombreAcademia('');
        setNombreAdmin('');
        setCorreo('');
        setContrasenia('');
        
        setTimeout(() => {
          alExito();
        }, 4000);
      } else {
        setError(resultado.mensaje || 'Error al realizar el registro.');
      }
    } catch (err) {
      setError('Ocurrió un error al procesar el registro.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <form onSubmit={manejarEnvio} className="space-y-4">
      {error && (
        <div className="p-3.5 text-sm rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 font-medium">
          {error}
        </div>
      )}

      {exitoMsg && (
        <div className="p-3.5 text-sm rounded-xl bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 font-medium">
          {exitoMsg}
        </div>
      )}

      <Entrada
        etiqueta="Nombre de la Academia"
        placeholder="Academia Mozart, Escuela Deportiva..."
        value={nombreAcademia}
        onChange={(e) => setNombreAcademia(e.target.value)}
        required
        disabled={cargando}
      />

      <Entrada
        etiqueta="Nombre del Administrador"
        placeholder="Tu nombre completo"
        value={nombreAdmin}
        onChange={(e) => setNombreAdmin(e.target.value)}
        required
        disabled={cargando}
      />

      <Entrada
        etiqueta="Correo del Administrador"
        type="email"
        placeholder="ejemplo@academia.com"
        value={correo}
        onChange={(e) => setCorreo(e.target.value)}
        required
        disabled={cargando}
      />

      <Entrada
        etiqueta="Contraseña"
        type="password"
        placeholder="Mínimo 6 caracteres"
        value={contrasenia}
        onChange={(e) => setContrasenia(e.target.value)}
        required
        disabled={cargando}
      />

      <Boton type="submit" className="w-full mt-2" cargando={cargando}>
        Registrar y Crear Cuenta
      </Boton>
    </form>
  );
}
