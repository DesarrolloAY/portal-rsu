<?php

namespace App\Modules\G5_Recreacion\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Emprendedor;
use App\Modules\G5_Recreacion\Models\Catalogo;
use App\Modules\G5_Recreacion\Models\Consulta;
use App\Modules\G5_Recreacion\Models\Galeria;
use App\Modules\G5_Recreacion\Models\Solicitud;
use App\Modules\G5_Recreacion\Models\SolicitudDetalle;
use App\Modules\G5_Recreacion\Support\Alcance;
use App\Modules\G5_Recreacion\Support\Mensajes;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Gestión del módulo, compartida por los dos paneles:
 *  - /api/g5/panel/... el emprendedor, solo con lo suyo.
 *  - /api/g5/admin/... superadmin o admin_g5, con todos los emprendedores del bloque 5.
 * El alcance sale de la ruta (ver Support\Alcance); lo que queda fuera responde 404.
 */
class GestionController extends Controller
{
    /** Restringe una consulta a los emprendedores que puede ver quien llama. */
    private function propios(Builder $query, Alcance $alcance, ?int $soloUno = null): Builder
    {
        return $query->whereIn('id_emprendedor', $soloUno && $alcance->incluye($soloUno) ? [$soloUno] : $alcance->ids);
    }

    private function item(Request $request, int $id): Catalogo
    {
        return $this->propios(Catalogo::query(), Alcance::desde($request))->findOrFail($id);
    }

    /** Todo lo que el panel necesita en una sola carga. El admin puede filtrar con ?emprendedor=ID. */
    public function index(Request $request): JsonResponse
    {
        $alcance = Alcance::desde($request);
        $uno = $request->integer('emprendedor') ?: null;
        $solicitudes = $this->propios(Solicitud::query(), $alcance, $uno)->latest()->orderByDesc('id_solicitud')->limit(500)->get();

        return response()->json([
            'es_admin' => $alcance->esAdmin,
            'emprendedores' => Emprendedor::whereIn('id_emprendedor', $alcance->ids)->orderBy('codigo')
                ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'telefono_whatsapp', 'estado']),
            'catalogo' => $this->propios(Catalogo::query(), $alcance, $uno)->with('galerias')->orderBy('id_catalogo')->get(),
            'solicitudes' => $solicitudes,
            'solicitud_detalles' => SolicitudDetalle::whereIn('id_solicitud', $solicitudes->pluck('id_solicitud'))->get(),
            'consultas' => $this->propios(Consulta::query(), $alcance, $uno)->latest()->orderByDesc('id_consulta')->limit(500)->get(),
        ]);
    }

    /**
     * Consulta liviana que el panel repite cada pocos segundos: si cambia el último id,
     * el front recarga el panel y avisa que llegó algo nuevo.
     */
    public function novedades(Request $request): JsonResponse
    {
        $alcance = Alcance::desde($request);
        $solicitudes = $this->propios(Solicitud::query(), $alcance);
        $consultas = $this->propios(Consulta::query(), $alcance);
        $borradores = $this->propios(Catalogo::query(), $alcance)->where('estado_publicacion', 'borrador');

        return response()->json([
            'solicitudes_pendientes' => (clone $solicitudes)->where('estado_solicitud', 'pendiente')->count(),
            'consultas_sin_leer' => (clone $consultas)->where('estado_atencion', 'no_leido')->count(),
            'borradores' => (clone $borradores)->count(),
            'ultima_solicitud' => (clone $solicitudes)->orderByDesc('id_solicitud')
                ->first(['id_solicitud', 'id_emprendedor', 'tipo_operacion', 'cliente_nombre']),
            'ultima_consulta' => (clone $consultas)->orderByDesc('id_consulta')
                ->first(['id_consulta', 'id_emprendedor', 'remitente_nombre']),
            'ultima_solicitud_id' => (int) $solicitudes->max('id_solicitud'),
            'ultima_consulta_id' => (int) $consultas->max('id_consulta'),
            'ultimo_borrador_id' => (int) $borradores->max('id_catalogo'),
        ]);
    }

    /** Prender/apagar un ítem o ajustar las unidades que quedan. */
    public function stock(Request $request, int $id): JsonResponse
    {
        $item = $this->item($request, $id);
        $datos = $request->validate([
            'en_stock' => ['sometimes', 'boolean'],
            'stock_disponible' => ['sometimes', 'integer', 'min:0', 'max:9999'],
        ], Mensajes::VALIDACION, Mensajes::NOMBRES);

        if (array_key_exists('stock_disponible', $datos)) {
            $item->stock_disponible = $datos['stock_disponible'];
            $item->en_stock = $datos['stock_disponible'] > 0;
        }
        if (array_key_exists('en_stock', $datos)) {
            $item->en_stock = $datos['en_stock'];
            // Al reactivar una pieza con stock en cero, se asume que hay al menos una.
            if ($item->en_stock && $item->controla_stock && ! $item->stock_disponible) {
                $item->stock_disponible = 1;
            }
        }
        $item->save();

        return response()->json(['item' => $item->load('galerias')]);
    }

    /** Aceptar, rechazar o cerrar una solicitud. Al aceptar se descuenta el stock. */
    public function solicitud(Request $request, int $id): JsonResponse
    {
        $alcance = Alcance::desde($request);
        $datos = $request->validate([
            'estado_solicitud' => ['required', Rule::in(['confirmada', 'rechazada', 'completada', 'cancelada'])],
        ], Mensajes::VALIDACION, Mensajes::NOMBRES);

        [$solicitud, $afectados] = DB::transaction(function () use ($alcance, $id, $datos) {
            $solicitud = $this->propios(Solicitud::query(), $alcance)->lockForUpdate()->findOrFail($id);
            $nuevo = $datos['estado_solicitud'];

            if (! in_array($nuevo, Solicitud::TRANSICIONES[$solicitud->estado_solicitud] ?? [], true)) {
                throw ValidationException::withMessages([
                    'estado_solicitud' => "Una solicitud {$solicitud->estado_solicitud} no puede pasar a {$nuevo}.",
                ]);
            }

            $afectados = collect();
            if ($nuevo === 'confirmada') {
                foreach ($solicitud->detalles as $detalle) {
                    $item = Catalogo::lockForUpdate()->find($detalle->id_catalogo);
                    if (! $item->controla_stock) {
                        continue;
                    }
                    if ($item->stock_disponible < $detalle->cantidad) {
                        throw ValidationException::withMessages([
                            'estado_solicitud' => "No alcanza el stock de «{$item->titulo}»: quedan {$item->stock_disponible}.",
                        ]);
                    }
                    $item->stock_disponible -= $detalle->cantidad;
                    $item->en_stock = $item->en_stock && $item->stock_disponible > 0;
                    $item->save();
                    $afectados->push($item->load('galerias'));
                }
            }

            $solicitud->update(['estado_solicitud' => $nuevo]);

            return [$solicitud, $afectados];
        });

        return response()->json(['solicitud' => $solicitud->fresh(), 'catalogo' => $afectados->values()]);
    }

    /** Marcar una duda como respondida (por WhatsApp o desde la web). */
    public function consulta(Request $request, int $id): JsonResponse
    {
        $consulta = $this->propios(Consulta::query(), Alcance::desde($request))->findOrFail($id);
        $datos = $request->validate([
            'estado_atencion' => ['required', Rule::in(['no_leido', 'respondido_web', 'respondido_whatsapp'])],
            'respuesta_emprendedor' => ['nullable', 'string', 'max:2000'],
        ], Mensajes::VALIDACION, Mensajes::NOMBRES);
        $consulta->update($datos);

        return response()->json(['consulta' => $consulta]);
    }

    private function reglas(bool $creando, Alcance $alcance): array
    {
        $req = $creando ? 'required' : 'sometimes';

        return [
            // El admin elige de quién es el ítem; el emprendedor siempre crea para sí mismo.
            'id_emprendedor' => [$creando && $alcance->esAdmin ? 'required' : 'prohibited', 'integer', Rule::in($alcance->ids->all())],
            'tipo_item' => [$req, Rule::in(Catalogo::TIPOS)],
            'titulo' => [$req, 'string', 'min:3', 'max:150'],
            'descripcion' => [$req, 'string', 'min:10', 'max:2000'],
            'detalles_adicionales' => ['nullable', 'string', 'max:1000'],
            'precio_referencial' => [$req, 'numeric', 'min:0', 'max:99999.99'],
            'unidad_medida' => [$req, 'string', 'max:50'],
            'disponibilidad_dias' => ['nullable', 'string', 'max:100'],
            'controla_stock' => ['sometimes', 'boolean'],
            'stock_disponible' => ['nullable', 'required_if_accepted:controla_stock', 'integer', 'min:0', 'max:9999'],
            'anticipacion_minima_horas' => ['nullable', 'integer', 'min:0', 'max:168'],
            'cupo_maximo_personas' => ['nullable', 'integer', 'min:1', 'max:500'],
        ];
    }

    /** Si el ítem lleva la cuenta de unidades, está disponible mientras queden. */
    private function ajustarExistencias(Catalogo $item): void
    {
        if ($item->controla_stock) {
            $item->en_stock = ($item->stock_disponible ?? 0) > 0;
        } else {
            $item->stock_disponible = null;
        }
    }

    /** Todo ítem nuevo nace en borrador y sin sello RSU: el admin del bloque lo revisa y lo publica. */
    public function crearItem(Request $request): JsonResponse
    {
        $alcance = Alcance::desde($request);
        $datos = $request->validate($this->reglas(true, $alcance), Mensajes::VALIDACION, Mensajes::NOMBRES);

        $item = new Catalogo([
            ...$datos,
            'id_emprendedor' => $alcance->esAdmin ? $datos['id_emprendedor'] : $alcance->ids->first(),
            'disponibilidad_dias' => $datos['disponibilidad_dias'] ?? 'Todos los días',
            'anticipacion_minima_horas' => $datos['anticipacion_minima_horas'] ?? 0,
            'controla_stock' => $datos['controla_stock'] ?? false,
        ]);
        $item->en_stock = true;
        $item->verificado_rsu = false;
        $item->estado_publicacion = 'borrador';
        $this->ajustarExistencias($item);
        $item->save();

        return response()->json(['item' => $item->fresh()->load('galerias')], 201);
    }

    public function actualizarItem(Request $request, int $id): JsonResponse
    {
        $item = $this->item($request, $id);
        $datos = $request->validate($this->reglas(false, Alcance::desde($request)), Mensajes::VALIDACION, Mensajes::NOMBRES);

        $item->fill($datos);
        if (array_key_exists('controla_stock', $datos) || array_key_exists('stock_disponible', $datos)) {
            $this->ajustarExistencias($item);
        }
        $item->save();

        return response()->json(['item' => $item->load('galerias')]);
    }

    /** Solo se borra si nunca entró en una solicitud; si no, se marca como agotado. */
    public function borrarItem(Request $request, int $id): JsonResponse
    {
        $item = $this->item($request, $id);
        if (SolicitudDetalle::where('id_catalogo', $item->id_catalogo)->exists()) {
            throw ValidationException::withMessages([
                'item' => 'Este producto ya tiene solicitudes, así que no se puede borrar. Márcalo como agotado.',
            ]);
        }

        DB::transaction(function () use ($item) {
            $item->galerias->each(fn (Galeria $g) => $this->borrarArchivo($g->url_imagen));
            $item->delete();
        });

        return response()->json(['ok' => true]);
    }

    /** Sube la foto principal del ítem (multipart/form-data) y reemplaza la anterior. */
    public function foto(Request $request, int $id): JsonResponse
    {
        $item = $this->item($request, $id);
        $datos = $request->validate([
            'foto' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120', 'dimensions:min_width=400,min_height=300'],
            'texto_alternativo' => ['required', 'string', 'min:5', 'max:150'],
        ], Mensajes::VALIDACION, Mensajes::NOMBRES);

        $ruta = $datos['foto']->storeAs(
            'g5/catalogo',
            $item->id_catalogo.'-'.Str::random(10).'.'.$datos['foto']->extension(),
            'public',
        );

        DB::transaction(function () use ($item, $ruta, $datos) {
            foreach ($item->galerias()->where('es_portada', true)->get() as $anterior) {
                $this->borrarArchivo($anterior->url_imagen);
                $anterior->delete();
            }
            $item->galerias()->create([
                'url_imagen' => Storage::disk('public')->url($ruta),
                'texto_alternativo' => $datos['texto_alternativo'],
                'es_portada' => true,
                'orden_visualizacion' => 1,
            ]);
        });

        return response()->json(['item' => $item->load('galerias')]);
    }

    /** Borra del disco las fotos subidas al portal (las enlazadas desde Wikimedia no se tocan). */
    private function borrarArchivo(string $url): void
    {
        $base = Storage::disk('public')->url('');
        if (str_starts_with($url, $base)) {
            Storage::disk('public')->delete(substr($url, strlen($base)));
        }
    }
}
