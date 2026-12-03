<?php

namespace App\Modules\G5_Recreacion\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Emprendedor;
use App\Modules\G5_Recreacion\Models\Catalogo;
use App\Modules\G5_Recreacion\Models\Consulta;
use App\Modules\G5_Recreacion\Models\Solicitud;
use App\Modules\G5_Recreacion\Support\Alcance;
use App\Modules\G5_Recreacion\Support\Mensajes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/**
 * Solo para superadmin y admin_g5 (rutas /api/g5/admin, protegidas con module.access:5):
 * supervisa a los emprendedores del bloque, verifica el sello RSU y decide qué se publica.
 * Las cuentas de usuario y el alta de emprendedores son del núcleo (Grupo 7).
 */
class AdminController extends Controller
{
    /** Una fila por emprendedor del bloque con lo que necesita atención, más los totales. */
    public function resumen(): JsonResponse
    {
        $items = Catalogo::select('id_emprendedor')
            ->selectRaw("SUM(estado_publicacion = 'publicado') AS publicados")
            ->selectRaw("SUM(estado_publicacion = 'publicado' AND verificado_rsu = 0) AS sin_rsu")
            ->selectRaw("SUM(estado_publicacion = 'borrador') AS borradores")
            ->selectRaw('SUM(en_stock = 0) AS agotados')
            ->groupBy('id_emprendedor')->get()->keyBy('id_emprendedor');

        $solicitudes = Solicitud::select('id_emprendedor')
            ->selectRaw("SUM(estado_solicitud = 'pendiente') AS pendientes")
            ->selectRaw("SUM(estado_solicitud IN ('confirmada', 'completada')) AS aceptadas")
            ->selectRaw("SUM(estado_solicitud = 'rechazada') AS rechazadas")
            ->selectRaw("SUM(CASE WHEN estado_solicitud IN ('confirmada', 'completada') THEN monto_total_estimado ELSE 0 END) AS monto_aceptado")
            ->selectRaw('MAX(created_at) AS ultima')
            ->groupBy('id_emprendedor')->get()->keyBy('id_emprendedor');

        $dudas = Consulta::select('id_emprendedor')
            ->selectRaw("SUM(estado_atencion = 'no_leido') AS sin_responder")
            ->groupBy('id_emprendedor')->get()->keyBy('id_emprendedor');

        $filas = Emprendedor::where('id_bloque', Alcance::BLOQUE)->orderBy('codigo')->get()
            ->map(function (Emprendedor $e) use ($items, $solicitudes, $dudas) {
                $i = $items->get($e->id_emprendedor);
                $s = $solicitudes->get($e->id_emprendedor);

                return [
                    'id_emprendedor' => $e->id_emprendedor,
                    'codigo' => $e->codigo,
                    'nombre' => $e->nombre_publico,
                    'emprendimiento' => $e->nombre_emprendimiento,
                    'estado' => $e->estado,
                    'tiene_cuenta' => $e->user_id !== null,
                    'publicados' => (int) ($i->publicados ?? 0),
                    'sin_rsu' => (int) ($i->sin_rsu ?? 0),
                    'borradores' => (int) ($i->borradores ?? 0),
                    'agotados' => (int) ($i->agotados ?? 0),
                    'pendientes' => (int) ($s->pendientes ?? 0),
                    'aceptadas' => (int) ($s->aceptadas ?? 0),
                    'rechazadas' => (int) ($s->rechazadas ?? 0),
                    'monto_aceptado' => round((float) ($s->monto_aceptado ?? 0), 2),
                    'ultima_solicitud' => $s->ultima ?? null,
                    'dudas_sin_responder' => (int) ($dudas->get($e->id_emprendedor)->sin_responder ?? 0),
                ];
            });

        $suma = fn (string $campo) => $filas->sum($campo);

        return response()->json([
            'emprendedores' => $filas,
            'totales' => [
                'pendientes' => $suma('pendientes'),
                'aceptadas' => $suma('aceptadas'),
                'monto_aceptado' => round($suma('monto_aceptado'), 2),
                'sin_rsu' => $suma('sin_rsu'),
                'borradores' => $suma('borradores'),
                'dudas_sin_responder' => $suma('dudas_sin_responder'),
            ],
        ]);
    }

    /** Verificar el sello RSU o cambiar si un ítem se publica, queda en borrador o se oculta. */
    public function publicacion(Request $request, int $id): JsonResponse
    {
        $item = Catalogo::whereIn('id_emprendedor', Alcance::desde($request)->ids)->findOrFail($id);
        $datos = $request->validate([
            'verificado_rsu' => ['sometimes', 'boolean'],
            'estado_publicacion' => ['sometimes', Rule::in(['borrador', 'publicado', 'oculto'])],
        ], Mensajes::VALIDACION, Mensajes::NOMBRES);
        $item->forceFill($datos)->save();

        return response()->json(['item' => $item->load('galerias')]);
    }
}
