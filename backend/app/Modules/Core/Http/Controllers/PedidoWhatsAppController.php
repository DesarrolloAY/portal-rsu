<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Pedido;
use App\Modules\Core\Services\WhatsAppMensaje;
use App\Modules\Core\Support\ModuloRegistry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Convierte el carrito (armado en localStorage) en pedidos y enlaces de WhatsApp.
 *
 * Reglas:
 *  - Requiere usuario autenticado (login "bajo demanda" en el frontend).
 *  - Un pedido por emprendedor: si el carrito tiene ítems de 3 emprendedores, se crean 3 pedidos
 *    y se devuelven 3 enlaces (cada emprendedor cobra por separado).
 *  - Precios y disponibilidad se leen SIEMPRE de la base (v_catalogo_portal), nunca del cliente.
 *  - Solo se aceptan ítems publicados de emprendedores con consentimiento vigente y WhatsApp autorizado.
 */
class PedidoWhatsAppController extends Controller
{
    public function __construct(private readonly WhatsAppMensaje $whatsapp)
    {
    }

    /**
     * POST /api/core/pedidos/whatsapp
     * {
     *   "items": [ {"tipo":"art_producto","id":12,"cantidad":2},
     *              {"tipo":"tex_producto","id":4,"cantidad":1,"id_variante":9},
     *              {"tipo":"gas_plato","id":7,"cantidad":3,"observacion":"sin ají"} ],
     *   "notas": "Recojo el sábado",
     *   "telefono_cliente": "987654321"
     * }
     */
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'items' => ['required', 'array', 'min:1', 'max:50'],
            'items.*.tipo' => ['required', Rule::in(ModuloRegistry::tiposItem())],
            'items.*.id' => ['required', 'integer', 'min:1'],
            'items.*.cantidad' => ['required', 'integer', 'min:1', 'max:99'],
            'items.*.id_variante' => ['nullable', 'integer', 'min:1'],
            'items.*.id_fecha' => ['nullable', 'integer', 'min:1'],
            'items.*.observacion' => ['nullable', 'string', 'max:255'],
            'items.*.personalizacion' => ['nullable', 'string', 'max:255'],
            'notas' => ['nullable', 'string', 'max:500'],
            'telefono_cliente' => ['nullable', 'regex:/^9\d{8}$/'],
        ]);

        $user = $request->user();
        $lineas = $this->resolverItems($datos['items']);

        // Agrupar por emprendedor
        $grupos = collect($lineas)->groupBy('id_emprendedor');

        $resultado = DB::transaction(function () use ($grupos, $user, $datos) {
            $pedidos = [];

            foreach ($grupos as $idEmprendedor => $items) {
                $emprendedor = DB::table('v_emprendedores_publicos')->where('id_emprendedor', $idEmprendedor)->first();

                if (! $emprendedor || ! $emprendedor->telefono_whatsapp) {
                    throw ValidationException::withMessages([
                        'items' => 'Uno de los emprendedores no recibe pedidos por WhatsApp en este momento.',
                    ]);
                }

                $total = round($items->sum(fn ($l) => $l['cantidad'] * $l['precio_unitario']), 2);
                $codigo = 'RSU-' . now()->format('ymd') . '-' . Str::upper(Str::random(6));
                $nombreCliente = $user->name;

                $mensaje = $this->whatsapp->pedido(
                    $codigo,
                    $emprendedor->nombre_emprendimiento,
                    $nombreCliente,
                    $items->map(fn ($l) => [
                        'nombre' => $l['nombre'],
                        'cantidad' => $l['cantidad'],
                        'precio_unitario' => $l['precio_unitario'],
                        'extra' => $l['texto_extra'],
                    ])->all(),
                    $total,
                    $datos['notas'] ?? null,
                );

                $pedido = Pedido::create([
                    'codigo' => $codigo,
                    'id_bloque' => $emprendedor->id_bloque,
                    'id_emprendedor' => $idEmprendedor,
                    'user_id' => $user->id,
                    'nombre_cliente' => $nombreCliente,
                    'telefono_cliente' => $datos['telefono_cliente'] ?? $user->telefono,
                    'total' => $total,
                    'estado' => 'enviado_whatsapp',
                    'mensaje_whatsapp' => $mensaje,
                    'notas_cliente' => $datos['notas'] ?? null,
                ]);

                foreach ($items as $linea) {
                    $cfg = ModuloRegistry::get($linea['tipo']);
                    DB::table($cfg['detalle']['tabla'])->insert(array_merge([
                        'id_pedido' => $pedido->id_pedido,
                        $cfg['detalle']['fk'] => $linea['id'],
                        'cantidad' => $linea['cantidad'],
                        'precio_unitario' => $linea['precio_unitario'],
                    ], $linea['extras']));
                }

                $pedidos[] = [
                    'id_pedido' => $pedido->id_pedido,
                    'codigo' => $codigo,
                    'id_emprendedor' => (int) $idEmprendedor,
                    'emprendimiento' => $emprendedor->nombre_emprendimiento,
                    'total' => $total,
                    'whatsapp_url' => $this->whatsapp->url($emprendedor->telefono_whatsapp, $mensaje),
                ];
            }

            return $pedidos;
        });

        foreach ($resultado as $p) {
            Auditoria::registrar($request, 'pedido.crear', 'pedidos', $p['id_pedido'], ['codigo' => $p['codigo']]);
        }

        return response()->json(['pedidos' => $resultado], 201);
    }

    /** GET /api/core/pedidos/mios — historial del cliente. */
    public function mios(Request $request): JsonResponse
    {
        $pedidos = Pedido::with('emprendedor:id_emprendedor,nombre_emprendimiento')
            ->where('user_id', $request->user()->id)
            ->latest()
            ->paginate(15, ['id_pedido', 'codigo', 'id_emprendedor', 'total', 'estado', 'created_at']);

        return response()->json($pedidos);
    }

    /** PATCH /api/core/pedidos/{pedido}/estado  { estado, comentario? } */
    public function actualizarEstado(Request $request, Pedido $pedido): JsonResponse
    {
        Gate::authorize('actualizarEstado', $pedido);

        $datos = $request->validate([
            'estado' => ['required', Rule::in(Pedido::ESTADOS)],
        ]);

        // El trigger trg_pedidos_au registra el cambio en pedido_historial con este usuario.
        DB::statement('SET @rsu_user_id = ?', [$request->user()->id]);
        $pedido->update(['estado' => $datos['estado']]);

        return response()->json(['pedido' => $pedido->fresh('historial')]);
    }

    /**
     * Valida cada ítem contra el catálogo público y calcula el precio real.
     *
     * @return array<int, array<string, mixed>>
     */
    private function resolverItems(array $items): array
    {
        $lineas = [];

        foreach ($items as $i => $item) {
            $cfg = ModuloRegistry::get($item['tipo']);

            $publico = DB::table('v_catalogo_portal')
                ->where('tipo_item', $item['tipo'])
                ->where('id_item', $item['id'])
                ->first();

            if (! $publico) {
                throw ValidationException::withMessages([
                    "items.$i" => 'Este producto ya no está disponible. Retíralo del carrito.',
                ]);
            }

            $precio = (float) $publico->precio;
            $extras = [];
            $textoExtra = null;

            foreach ($cfg['extras'] as $campo => $columna) {
                if (array_key_exists($campo, $item) && $item[$campo] !== null) {
                    $extras[$columna] = $item[$campo];
                }
            }

            // G4: la variante (talla/color) debe pertenecer al producto y suma su precio adicional.
            if ($item['tipo'] === 'tex_producto' && isset($extras['id_variante'])) {
                $variante = DB::table('tex_variantes as v')
                    ->leftJoin('tex_tallas as t', 't.id_talla', '=', 'v.id_talla')
                    ->leftJoin('tex_colores as c', 'c.id_color', '=', 'v.id_color')
                    ->where('v.id_variante', $extras['id_variante'])
                    ->where('v.id_producto', $item['id'])
                    ->where('v.activo', 1)
                    ->first(['v.precio_adicional', 't.codigo as talla', 'c.nombre as color']);

                if (! $variante) {
                    throw ValidationException::withMessages(["items.$i" => 'La talla o el color elegido no está disponible.']);
                }

                $precio += (float) $variante->precio_adicional;
                $textoExtra = trim(implode(' · ', array_filter(['Talla ' . $variante->talla, $variante->color])), ' ·');
            }

            // G5: la fecha elegida debe pertenecer a la experiencia.
            if ($item['tipo'] === 'rec_experiencia' && isset($extras['id_fecha'])) {
                $fecha = DB::table('rec_fechas_disponibles')
                    ->where('id_fecha', $extras['id_fecha'])
                    ->where('id_experiencia', $item['id'])
                    ->value('fecha_hora');

                if (! $fecha) {
                    throw ValidationException::withMessages(["items.$i" => 'La fecha elegida ya no está disponible.']);
                }

                $textoExtra = 'Fecha: ' . date('d/m/Y H:i', strtotime($fecha));
            }

            $textoExtra ??= $extras['observacion'] ?? $extras['personalizacion'] ?? null;

            $lineas[] = [
                'tipo' => $item['tipo'],
                'id' => (int) $item['id'],
                'id_emprendedor' => (int) $publico->id_emprendedor,
                'nombre' => $publico->nombre,
                'cantidad' => (int) $item['cantidad'],
                'precio_unitario' => round($precio, 2),
                'extras' => $extras,
                'texto_extra' => $textoExtra,
            ];
        }

        return $lineas;
    }
}
