import { NextRequest, NextResponse } from 'next/server';
import { ejecutarReinicioImpagosCiclico } from '@/features/configuracion/acciones';

// Endpoint GET: /api/tareas/reiniciar-impagos
// Se puede ejecutar mediante una tarea cron (ej. Vercel Cron, GitHub Actions) diariamente.
export async function GET(solicitud: NextRequest) {
  try {
    // Permitir pasar un parámetro '?dia=X' para realizar pruebas manuales del cron
    const { searchParams } = new URL(solicitud.url);
    const parametroDia = searchParams.get('dia');
    
    let diaDelMesAProcesar = new Date().getDate(); // Por defecto, el día actual local del servidor

    if (parametroDia) {
      const diaParseado = parseInt(parametroDia);
      if (isNaN(diaParseado) || diaParseado < 1 || diaParseado > 28) {
        return NextResponse.json(
          { exito: false, mensaje: 'El parámetro "dia" debe ser un número entero entre 1 y 28.' },
          { status: 400 }
        );
      }
      diaDelMesAProcesar = diaParseado;
    }

    // Ejecutar el proceso cíclico de reinicios
    const resultado = await ejecutarReinicioImpagosCiclico(diaDelMesAProcesar);

    if (resultado.exito) {
      return NextResponse.json({
        exito: true,
        mensaje: resultado.mensaje,
        diaProcesado: resultado.diaProcesado,
        academiasAfectadas: resultado.academiasProcesadas || 0,
      });
    } else {
      return NextResponse.json(
        { exito: false, error: resultado.error },
        { status: 500 }
      );
    }
  } catch (error: any) {
    return NextResponse.json(
      { exito: false, mensaje: 'Error interno en la ejecución de la tarea.', detalle: error?.message },
      { status: 500 }
    );
  }
}
