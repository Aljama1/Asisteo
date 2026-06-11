'use client';

import * as React from 'react';
import { Sun, Moon } from 'lucide-react';
import { Boton } from '@/components/ui/boton';

export function SelectorTema() {
  const [tema, setTema] = React.useState<'claro' | 'oscuro'>('claro');

  React.useEffect(() => {
    // Al montar, leer el tema actual de localStorage o del sistema
    const temaGuardado = localStorage.getItem('asisteo-tema') as 'claro' | 'oscuro' | null;
    const prefiereOscuro = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const temaInicial = temaGuardado || (prefiereOscuro ? 'oscuro' : 'claro');
    setTema(temaInicial);
    
    if (temaInicial === 'oscuro') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const alternarTema = () => {
    const nuevoTema = tema === 'claro' ? 'oscuro' : 'claro';
    setTema(nuevoTema);
    localStorage.setItem('asisteo-tema', nuevoTema);

    if (nuevoTema === 'oscuro') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  return (
    <Boton
      variante="fantasma"
      tamanio="icono"
      onClick={alternarTema}
      className="w-10 h-10 rounded-xl"
      title={tema === 'claro' ? 'Cambiar a modo oscuro' : 'Cambiar a modo claro'}
    >
      {tema === 'claro' ? (
        <Moon className="w-5 h-5 text-slate-700 dark:text-slate-300" />
      ) : (
        <Sun className="w-5 h-5 text-slate-700 dark:text-slate-300" />
      )}
    </Boton>
  );
}
