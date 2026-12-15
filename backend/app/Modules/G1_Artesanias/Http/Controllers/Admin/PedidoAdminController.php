<?php

namespace App\Modules\G1_Artesanias\Http\Controllers\Admin;

use App\Modules\G1_Artesanias\Http\Controllers\G1Controller;
use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Panel G1: pedidos del bloque (tabla común "pedidos" + art_pedido_detalles), solo lectura.
 * El cambio de estado usa la ruta del núcleo: PATCH /api/core/pedidos/{id}/estado.
 */
class PedidoAdminController extends G1Controller
{
    /** GET /api/g1/admin/pedidos?estado=&emprendedor= */
    public function index(Request $request): JsonResponse
    {
        $pedidos = DB::table('pedidos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('p.id_bloque', G1::BLOQUE)
            ->when($request->query('estado'), fn ($w, $estado) => $w->where('p.estado', $estado))
            ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('p.id_emprendedor', (int) $id))
            ->orderByDesc('p.created_at')
            ->select('p.id_pedido', 'p.codigo', 'p.nombre_cliente', 'p.telefono_cliente', 'p.total', 'p.estado',
                'p.notas_cliente', 'p.created_at', 'e.id_emprendedor', 'e.nombre_publico')
            ->paginate(20);

        $ids = collect($pedidos->items())->pluck('id_pedido');
        $lineas = DB::table('art_pedido_detalles as d')
            ->join('art_productos as pr', 'pr.id_producto', '=', 'd.id_producto')
            ->whereIn('d.id_pedido', $ids)
            ->get(['d.id_pedido', 'pr.nombre', 'd.cantidad', 'd.precio_unitario', 'd.subtotal'])
            ->groupBy('id_pedido');

        $pedidos->getCollection()->transform(function ($p) use ($lineas) {
            $p->detalles = $lineas->get($p->id_pedido, collect())->values();

            return $p;
        });

        return response()->json($pedidos);
    }

    /** GET /api/g1/admin/pedidos/{id} — con su historial de estados. */
    public function show(int $id): JsonResponse
    {
        $pedido = DB::table('pedidos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('p.id_pedido', $id)
            ->where('p.id_bloque', G1::BLOQUE)
            ->first(['p.*', 'e.nombre_publico', 'e.telefono_whatsapp']);
        abort_unless($pedido, 404, 'Ese pedido no es de Artesanías.');

        return response()->json([
            'pedido' => $pedido,
            'detalles' => DB::table('art_pedido_detalles as d')
                ->join('art_productos as pr', 'pr.id_producto', '=', 'd.id_producto')
                ->where('d.id_pedido', $id)
                ->get(['pr.id_producto', 'pr.nombre', 'd.cantidad', 'd.precio_unitario', 'd.subtotal']),
            'historial' => DB::table('pedido_historial')->where('id_pedido', $id)->orderBy('created_at')
                ->get(['estado_anterior', 'estado_nuevo', 'comentario', 'created_at']),
        ]);
    }
}
