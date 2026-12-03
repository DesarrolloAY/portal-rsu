<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Pedido;
use App\Modules\G2_Gastronomia\Support\Bloque2;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Bandeja de pedidos del bloque 2 (solo lectura). Los pedidos los crea el carrito del núcleo
 * (POST /api/core/pedidos/whatsapp) y el estado se cambia con PATCH /api/core/pedidos/{id}/estado.
 */
class PedidoController extends Controller
{
    /** GET /api/g2/admin/pedidos?estado=&emprendedor=&q= */
    public function index(Request $request): JsonResponse
    {
        $request->validate(['estado' => ['nullable', Rule::in(Pedido::ESTADOS)]]);
        $q = trim((string) $request->query('q', ''));

        $pagina = DB::table('pedidos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('p.id_bloque', Bloque2::ID)
            ->when($request->query('estado'), fn ($w, $v) => $w->where('p.estado', $v))
            ->when($request->query('emprendedor'), fn ($w, $v) => $w->where('p.id_emprendedor', (int) $v))
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x->where('p.codigo', 'like', "%{$q}%")
                ->orWhere('p.nombre_cliente', 'like', "%{$q}%")))
            ->orderByDesc('p.created_at')
            ->select('p.id_pedido', 'p.codigo', 'p.id_emprendedor', 'e.nombre_emprendimiento', 'p.nombre_cliente',
                'p.telefono_cliente', 'p.total', 'p.estado', 'p.notas_cliente', 'p.created_at', 'p.updated_at')
            ->paginate(20);

        $detalles = DB::table('gas_pedido_detalles as d')->join('gas_platos as pl', 'pl.id_plato', '=', 'd.id_plato')
            ->whereIn('d.id_pedido', collect($pagina->items())->pluck('id_pedido'))
            ->get(['d.id_pedido', 'd.id_plato', 'pl.nombre', 'd.cantidad', 'd.precio_unitario', 'd.subtotal', 'd.observacion'])
            ->groupBy('id_pedido');

        $pagina->getCollection()->transform(function ($p) use ($detalles) {
            $p->detalles = $detalles[$p->id_pedido] ?? [];

            return $p;
        });

        return response()->json($pagina);
    }
}
