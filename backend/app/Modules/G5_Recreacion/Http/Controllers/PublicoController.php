<?php

namespace App\Modules\G5_Recreacion\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\G5_Recreacion\Models\Catalogo;
use App\Modules\G5_Recreacion\Models\Consulta;
use App\Modules\G5_Recreacion\Models\Solicitud;
use App\Modules\G5_Recreacion\Support\Alcance;
use App\Modules\G5_Recreacion\Support\Mensajes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Lo que usan los visitantes sin cuenta: ver emprendedores y catálogo, reservar o pedir,
 * y enviar dudas. Solo se muestran emprendedores de v_emprendedores_publicos, que ya
 * respeta el consentimiento de publicación del núcleo.
 */
class PublicoController extends Controller
{
    private const TELEFONO = 'regex:/^\+?[0-9 ]{6,20}$/';

    /** IDs de los emprendedores del bloque 5 visibles al público. */
    private function publicos(): Collection
    {
        return DB::table('v_emprendedores_publicos')->where('id_bloque', Alcance::BLOQUE)->pluck('id_emprendedor');
    }

    public function emprendedores(): JsonResponse
    {
        $emprendedores = DB::table('v_emprendedores_publicos')
            ->where('id_bloque', Alcance::BLOQUE)
            ->orderBy('codigo')
            ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'descripcion',
                'historia', 'foto_perfil', 'telefono_whatsapp', 'calificacion_promedio', 'total_comentarios']);

        return response()->json(['emprendedores' => $emprendedores]);
    }

    /** Catálogo publicado de los emprendedores visibles, con sus fotos. */
    public function catalogo(): JsonResponse
    {
        $catalogo = Catalogo::publicado()
            ->whereIn('id_emprendedor', $this->publicos())
            ->with('galerias')->orderBy('id_catalogo')->get();

        return response()->json(['catalogo' => $catalogo]);
    }

    /**
     * Registra una reserva en la quinta o un pedido de productos.
     * Los precios y el total se toman de la base, nunca de lo que manda el navegador.
     */
    public function solicitud(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'id_emprendedor' => ['required', 'integer', Rule::in($this->publicos()->all())],
            'tipo_operacion' => ['required', Rule::in(['reserva_quinta', 'pedido_productos'])],
            'cliente_nombre' => ['required', 'string', 'min:3', 'max:100'],
            'cliente_telefono' => ['required', 'string', self::TELEFONO],
            'cliente_email' => ['nullable', 'email', 'max:100'],
            'fecha_reserva' => ['nullable', 'required_if:tipo_operacion,reserva_quinta', 'date_format:Y-m-d', 'after_or_equal:today'],
            'hora_llegada' => ['nullable', 'date_format:H:i'],
            'cantidad_personas' => ['nullable', 'integer', 'min:1', 'max:200'],
            'notas_especiales' => ['nullable', 'string', 'max:1000'],
            'canal_notificacion' => ['nullable', Rule::in(['web_y_whatsapp', 'solo_web'])],
            'detalles' => ['required', 'array', 'min:1', 'max:30'],
            'detalles.*.id_catalogo' => ['required', 'integer', 'distinct'],
            'detalles.*.cantidad' => ['required', 'integer', 'min:1', 'max:'.Catalogo::TOPE_SIN_STOCK],
            'detalles.*.observacion_item' => ['nullable', 'string', 'max:200'],
        ], [
            ...Mensajes::VALIDACION,
            'id_emprendedor.in' => 'Ese emprendimiento no está recibiendo solicitudes.',
            'cliente_telefono.regex' => 'Escribe un celular válido.',
        ], Mensajes::NOMBRES);

        $solicitud = DB::transaction(function () use ($datos) {
            // Bloquea las filas para que dos pedidos no se lleven la misma pieza única.
            $items = Catalogo::whereIn('id_catalogo', array_column($datos['detalles'], 'id_catalogo'))
                ->lockForUpdate()->get()->keyBy('id_catalogo');
            $esPedido = $datos['tipo_operacion'] === 'pedido_productos';

            $monto = 0;
            $lineas = [];
            foreach ($datos['detalles'] as $i => $d) {
                $item = $items->get($d['id_catalogo']);
                if (! $item || $item->id_emprendedor !== (int) $datos['id_emprendedor'] || $item->estado_publicacion !== 'publicado') {
                    throw ValidationException::withMessages(["detalles.$i.id_catalogo" => 'Uno de los ítems ya no está disponible.']);
                }
                if (! $item->disponible() || $d['cantidad'] > $item->tope()) {
                    throw ValidationException::withMessages([
                        "detalles.$i.cantidad" => $item->disponible()
                            ? "De «{$item->titulo}» solo quedan {$item->tope()}."
                            : "«{$item->titulo}» está agotado temporalmente.",
                    ]);
                }
                if ($esPedido === in_array($item->tipo_item, Catalogo::TIPOS_RESERVA, true)) {
                    throw ValidationException::withMessages(["detalles.$i.id_catalogo" => 'Ese ítem no corresponde a este tipo de solicitud.']);
                }
                $monto += $item->precio_referencial * $d['cantidad'];
                $lineas[] = [
                    'id_catalogo' => $item->id_catalogo,
                    'cantidad' => $d['cantidad'],
                    'precio_unitario_historico' => $item->precio_referencial,
                    'observacion_item' => $d['observacion_item'] ?? null,
                ];
            }

            $solicitud = Solicitud::create([
                ...collect($datos)->except('detalles')->all(),
                'monto_total_estimado' => round($monto, 2),
                'canal_notificacion' => $datos['canal_notificacion'] ?? 'web_y_whatsapp',
                'estado_solicitud' => 'pendiente',
            ]);
            $solicitud->detalles()->createMany($lineas);

            return $solicitud->load('detalles');
        });

        return response()->json(['solicitud' => $solicitud], 201);
    }

    /** Duda de un visitante para un emprendedor. */
    public function consulta(Request $request): JsonResponse
    {
        $publicos = $this->publicos()->all();
        $datos = $request->validate([
            'id_emprendedor' => ['required', 'integer', Rule::in($publicos)],
            'id_catalogo' => ['nullable', 'integer',
                Rule::exists('tur_catalogo', 'id_catalogo')->where('id_emprendedor', (int) $request->input('id_emprendedor'))],
            'remitente_nombre' => ['required', 'string', 'min:3', 'max:100'],
            'remitente_telefono' => ['required', 'string', self::TELEFONO],
            'mensaje_consulta' => ['required', 'string', 'min:5', 'max:2000'],
        ], [
            ...Mensajes::VALIDACION,
            'id_emprendedor.in' => 'Ese emprendimiento no está recibiendo dudas.',
            'remitente_telefono.regex' => 'Escribe un celular válido.',
        ], Mensajes::NOMBRES);

        $consulta = Consulta::create([...$datos, 'estado_atencion' => 'no_leido']);

        return response()->json(['consulta' => $consulta->fresh()], 201);
    }
}
