'use client';

import * as React from 'react';
import { iniciarSesion } from '../acciones';
import { Entrada } from '@/components/ui/entrada';
import { Boton } from '@/components/ui/boton';
import { Mail, Lock, Shield, User } from 'lucide-react';

interface IniciarSesionFormProps {
  alExito: (rol: string) => void;
}

export function IniciarSesionForm({ alExito }: IniciarSesionFormProps) {
  const [correo, setCorreo] = React.useState('');
  const [contrasenia, setContrasenia] = React.useState('');
  const [cargando, setCargando] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const manejarEnvio = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correo || !contrasenia) {
      setError('Por favor, completa todos los campos.');
      return;
    }

    setCargando(true);
    setError(null);

    try {
      const resultado = await iniciarSesion(correo, contrasenia);
      if (resultado.exito && resultado.rol) {
        alExito(resultado.rol);
      } else {
        setError(resultado.mensaje || 'Error al iniciar sesión. Revisa tus credenciales.');
      }
    } catch (err: any) {
      setError('Ocurrió un error inesperado al intentar iniciar sesión.');
    } finally {
      setCargando(false);
    }
  };

  // Función para rellenar credenciales demo
  const iniciarDemo = async (rol: 'administrador' | 'profesor') => {
    setCargando(true);
    setError(null);
    
    // NOTA: Estas credenciales coinciden con las indicadas en el manual del desarrollador
    const correoDemo = rol === 'administrador' ? 'admin@academia.com' : 'profesor@academia.com';
    const contraseniaDemo = '123456';

    setCorreo(correoDemo);
    setContrasenia(contraseniaDemo);

    try {
      const resultado = await iniciarSesion(correoDemo, contraseniaDemo);
      if (resultado.exito && resultado.rol) {
        alExito(resultado.rol);
      } else {
        setError(
          `Las cuentas demo no están creadas en tu base de datos Supabase actual. Puedes crearlas registrando una nueva academia en la pestaña de al lado o ejecutando el script de inicialización.`
        );
      }
    } catch (err) {
      setError('Error al conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={manejarEnvio} className="space-y-4">
        {error && (
          <div className="p-3.5 text-sm rounded-xl bg-red-50 dark:bg-red-950/30 text-red-600 dark:text-red-400 border border-red-100 dark:border-red-900/50 font-medium">
            {error}
          </div>
        )}

        <Entrada
          etiqueta="Correo Electrónico"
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
          placeholder="••••••••"
          value={contrasenia}
          onChange={(e) => setContrasenia(e.target.value)}
          required
          disabled={cargando}
        />

        <Boton type="submit" className="w-full" cargando={cargando}>
          Entrar al Dashboard
        </Boton>
      </form>

      {/* Separador */}
      <div className="relative flex items-center justify-center py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-100 dark:border-slate-800" />
        </div>
        <span className="relative px-3 text-xs font-semibold text-slate-400 bg-white dark:bg-slate-900 uppercase tracking-wider">
          Probar con cuentas Demo
        </span>
      </div>

      {/* Botones Demo Rápidos */}
      <div className="grid grid-cols-2 gap-3">
        <Boton
          type="button"
          variante="secundario"
          className="flex items-center justify-center space-x-1.5 py-5 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:border-blue-500 dark:hover:border-blue-500 rounded-xl"
          onClick={() => iniciarDemo('administrador')}
          disabled={cargando}
        >
          <Shield className="w-4 h-4 text-blue-600 dark:text-blue-400" />
          <span>Administrador</span>
        </Boton>

        <Boton
          type="button"
          variante="secundario"
          className="flex items-center justify-center space-x-1.5 py-5 text-xs font-semibold border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-500 rounded-xl"
          onClick={() => iniciarDemo('profesor')}
          disabled={cargando}
        >
          <User className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Profesor</span>
        </Boton>
      </div>
    </div>
  );
}
