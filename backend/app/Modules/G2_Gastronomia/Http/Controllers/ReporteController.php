<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\G2_Gastronomia\Support\Bloque2;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

/** Indicadores del bloque 2 para el panel. */
class ReporteController extends Controller
{
    /** GET /api/g2/admin/resumen */
    public function resumen(): JsonResponse
    {
        $emp = DB::table('emprendedores')->where('id_bloque', Bloque2::ID);

        $platos = DB::table('gas_platos as p')->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('e.id_bloque', Bloque2::ID)->groupBy('p.estado')->pluck(DB::raw('COUNT(*) as n'), 'p.estado');

        $pedidos = DB::table('v_pedidos_totales')->where('id_bloque', Bloque2::ID)->get();

        $top = DB::table('gas_pedido_detalles as d')
            ->join('pedidos as p', 'p.id_pedido', '=', 'd.id_pedido')
            ->join('gas_platos as pl', 'pl.id_plato', '=', 'd.id_plato')
            ->where('p.estado', '<>', 'cancelado')
            ->groupBy('d.id_plato', 'pl.nombre')
            ->orderByDesc(DB::raw('SUM(d.cantidad)'))->limit(5)
            ->get(['d.id_plato', 'pl.nombre', DB::raw('SUM(d.cantidad) as unidades'), DB::raw('SUM(d.subtotal) as monto')]);

        return response()->json([
            'emprendedores' => [
                'total' => (clone $emp)->count(),
                'publicados' => (clone $emp)->where('estado', 'publicado')->count(),
                'por_confirmar' => (clone $emp)->where('nombre_publico', 'like', 'Por confirmar%')->count(),
                'con_consentimiento' => DB::table('v_consentimiento_vigente as v')
                    ->join('emprendedores as e', 'e.id_emprendedor', '=', 'v.id_emprendedor')
                    ->where('e.id_bloque', Bloque2::ID)->where('v.publica_nombre', 1)->count(),
            ],
            'platos' => collect(Bloque2::ESTADOS_PLATO)->mapWithKeys(fn ($e) => [$e => (int) ($platos[$e] ?? 0)]),
            'menus_activos' => DB::table('gas_menus as m')->join('emprendedores as e', 'e.id_emprendedor', '=', 'm.id_emprendedor')
                ->where('e.id_bloque', Bloque2::ID)->where('m.activo', 1)->count(),
            'pedidos' => [
                'total' => (int) $pedidos->sum('total_pedidos'),
                'enviados' => (int) $pedidos->sum('pedidos_enviados'),
                'confirmados' => (int) $pedidos->sum('pedidos_confirmados'),
                'entregados' => (int) $pedidos->sum('pedidos_entregados'),
                'cancelados' => (int) $pedidos->sum('pedidos_cancelados'),
                'monto_concretado' => round((float) $pedidos->sum('monto_concretado'), 2),
                'monto_solicitado' => round((float) $pedidos->sum('monto_solicitado'), 2),
            ],
            'por_emprendedor' => $pedidos->sortByDesc('total_pedidos')->values(),
            'top_platos' => $top,
        ]);
    }
}
