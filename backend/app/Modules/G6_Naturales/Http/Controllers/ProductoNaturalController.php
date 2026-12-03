<?php

namespace App\Modules\G6_Naturales\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;
use App\Modules\Core\Models\Auditoria;
use App\Modules\G6_Naturales\Models\Producto;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

/**
 * Catálogo del Grupo 6 (Productos Naturales, tablas pn_*).
 *
 * Público:  index / show (solo lo que expone v_catalogo_portal: publicado + aprobado + emprendedor público).
 * Panel:    CRUD, revisión, disponibilidad/stock e ingredientes. Requiere auth:sanctum + module.access:6.
 *
 * Reglas del esquema maestro que se respetan aquí:
 *  - Solo se publica un producto con revision_estado = 'aprobada' (CHECK chk_pn_revision_aprobada).
 *  - Cambiar un dato sensible (nombre, descripción, usos, advertencias...) vuelve la revisión a 'pendiente'
 *    y, si estaba publicado, lo regresa a 'borrador'.
 *  - id_emprendedor debe ser un emprendedor del bloque 6 que no esté suspendido.
 */
class ProductoNaturalController extends ModuloCatalogoController
{
    protected string $tipo = 'pn_producto';

    private const BLOQUE = 6;

    /** Lenguaje que promete curas: el módulo solo describe usos tradicionales. */
    private const PROMESAS = '/\b(cura|curan|curar|sana|sanan|garantiza|garantizado|milagro|milagroso|elimina el c[aá]ncer|100 ?% efectivo)\b/iu';

    // ------------------------------------------------------------------ PÚBLICO

    /** GET /api/g6/catalogo?q=&categoria=<slug>&emprendedor=&orden=recientes|precio_asc|precio_desc|nombre */
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        $consulta = DB::table('v_catalogo_portal as v')
            ->join('pn_productos as p', 'p.id_producto', '=', 'v.id_item')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('v.tipo_item', $this->tipo)
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x->where('v.nombre', 'like', "%{$q}%")->orWhere('p.presentacion', 'like', "%{$q}%")))
            ->when($request->query('categoria'), fn ($w, $slug) => $w->where('c.slug', (string) $slug))
            ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('v.id_emprendedor', (int) $id))
            ->select('v.*', 'p.presentacion', 'c.nombre as categoria', 'c.slug as categoria_slug');

        match ($request->query('orden')) {
            'precio_asc' => $consulta->orderBy('v.precio')->orderBy('v.nombre'),
            'precio_desc' => $consulta->orderByDesc('v.precio')->orderBy('v.nombre'),
            'nombre' => $consulta->orderBy('v.nombre'),
            default => $consulta->orderByDesc('v.created_at'),
        };

        return response()->json($consulta->paginate(12));
    }

    /** GET /api/g6/catalogo/{id}: añade ingredientes y advertencias al detalle del núcleo. */
    public function show(int $id): JsonResponse
    {
        $d = parent::show($id)->getData(true);
        $d['item'] = Arr::only((array) $d['item'], ['id_producto', 'nombre', 'slug', 'descripcion', 'presentacion',
            'usos_tradicionales', 'advertencias', 'precio', 'stock']);
        $d['ingredientes'] = DB::table('pn_producto_ingredientes as pi')
            ->join('ingredientes as i', 'i.id_ingrediente', '=', 'pi.id_ingrediente')
            ->where('pi.id_producto', $id)->orderBy('i.nombre')->get(['i.nombre', 'i.es_alergeno']);
        $cat = DB::table('categorias as c')->join('pn_productos as p', 'p.id_categoria', '=', 'c.id_categoria')
            ->where('p.id_producto', $id)->first(['c.nombre', 'c.slug']);
        $d['categoria'] = $cat?->nombre;
        $d['categoria_slug'] = $cat?->slug;

        return response()->json($d);
    }

    /** GET /api/g6/categorias */
    public function categorias(): JsonResponse
    {
        return response()->json(DB::table('categorias')->where('id_bloque', self::BLOQUE)->where('activo', 1)
            ->orderBy('nombre')->get(['id_categoria', 'nombre', 'slug']));
    }

    // ------------------------------------------------------------------ PANEL

    /** GET /api/g6/admin/items?estado=&revision=&q= */
    public function adminIndex(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        return response()->json(
            DB::table('pn_productos as p')
                ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
                ->where('e.id_bloque', self::BLOQUE)
                ->when($request->query('estado'), fn ($w, $v) => $w->where('p.estado', $v))
                ->when($request->query('revision'), fn ($w, $v) => $w->where('p.revision_estado', $v))
                ->when($q !== '', fn ($w) => $w->where('p.nombre', 'like', "%{$q}%"))
                ->orderByDesc('p.updated_at')
                ->select('p.*', 'e.nombre_emprendimiento', 'e.codigo as codigo_emprendedor',
                    DB::raw('(SELECT i.url_imagen FROM pn_producto_imagenes i WHERE i.id_producto = p.id_producto ORDER BY i.es_principal DESC, i.orden LIMIT 1) AS imagen'),
                    DB::raw('EXISTS(SELECT 1 FROM v_emprendedores_publicos vp WHERE vp.id_emprendedor = p.id_emprendedor) AS emprendedor_publico'))
                ->paginate(15)
        );
    }

    /** GET /api/g6/admin/resumen: contadores para el panel y avisos de stock bajo. */
    public function resumen(): JsonResponse
    {
        $base = fn () => DB::table('pn_productos as p')->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')->where('e.id_bloque', self::BLOQUE);

        return response()->json([
            'total' => $base()->count(),
            'publicados' => $base()->where('p.estado', 'publicado')->count(),
            'por_revisar' => $base()->where('p.revision_estado', 'pendiente')->count(),
            'observados' => $base()->where('p.revision_estado', 'observada')->count(),
            'agotados' => $base()->where('p.estado', 'agotado')->count(),
            'stock_bajo' => $base()->where('p.estado', 'publicado')->where('p.stock', '<=', 5)
                ->orderBy('p.stock')->limit(6)->get(['p.id_producto', 'p.nombre', 'p.stock']),
        ]);
    }

    /** GET /api/g6/admin/items/{id} */
    public function adminShow(int $id): JsonResponse
    {
        $p = $this->producto($id);

        return response()->json([
            'item' => $p,
            'imagenes' => $p->imagenes()->get(),
            'ingredientes' => DB::table('pn_producto_ingredientes')->where('id_producto', $id)->pluck('id_ingrediente'),
        ]);
    }

    /** POST /api/g6/admin/items */
    public function store(Request $request): JsonResponse
    {
        $d = $request->validate($this->reglas(true), $this->mensajes());
        $this->sinPromesas($d);

        $producto = DB::transaction(function () use ($d) {
            $p = Producto::create(Arr::except($d, ['ingredientes']) + [
                'slug' => $this->slugUnico($d['id_emprendedor'], $d['nombre']),
                'estado' => 'borrador',
                'revision_estado' => 'pendiente',
            ]);
            $this->sincronizarIngredientes($p->id_producto, $d['ingredientes'] ?? []);

            return $p;
        });
        Auditoria::registrar($request, 'g6.producto.crear', 'pn_productos', $producto->id_producto, ['nombre' => $producto->nombre], self::BLOQUE);

        return response()->json($producto->fresh(), 201);
    }

    /** PUT /api/g6/admin/items/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $p = $this->producto($id);
        $d = $request->validate($this->reglas(false), $this->mensajes());
        $this->sinPromesas($d);

        DB::transaction(function () use ($p, $d) {
            $cambioSensible = collect(Producto::CAMPOS_REVISABLES)->contains(fn ($c) => array_key_exists($c, $d) && (string) $d[$c] !== (string) $p->{$c});
            if (isset($d['nombre']) && $d['nombre'] !== $p->nombre) {
                $d['slug'] = $this->slugUnico($p->id_emprendedor, $d['nombre'], $p->id_producto);
            }
            $p->fill(Arr::except($d, ['ingredientes', 'id_emprendedor']));

            if (array_key_exists('ingredientes', $d)) {
                $actuales = DB::table('pn_producto_ingredientes')->where('id_producto', $p->id_producto)->pluck('id_ingrediente')->sort()->values()->all();
                $nuevos = collect($d['ingredientes'])->map(fn ($x) => (int) $x)->unique()->sort()->values()->all();
                $cambioSensible = $cambioSensible || $actuales !== $nuevos;
                $this->sincronizarIngredientes($p->id_producto, $nuevos);
            }

            if ($cambioSensible && $p->revision_estado !== 'pendiente') {
                $p->revision_estado = 'pendiente';
                $p->revisado_por = $p->revisado_en = $p->observacion_revision = null;
            }
            if ($cambioSensible && $p->estado === 'publicado') {
                $p->estado = 'borrador';
            }
            $this->ajustarStock($p);
            $p->save();
        });
        Auditoria::registrar($request, 'g6.producto.editar', 'pn_productos', $id, [], self::BLOQUE);

        return response()->json($p->fresh());
    }

    /** PATCH /api/g6/admin/items/{id}/revision  { revision_estado: aprobada|observada, observacion } */
    public function revisar(Request $request, int $id): JsonResponse
    {
        $p = $this->producto($id);
        $d = $request->validate([
            'revision_estado' => ['required', Rule::in(['aprobada', 'observada'])],
            'observacion' => ['required_if:revision_estado,observada', 'nullable', 'string', 'max:255'],
        ], ['observacion.required_if' => 'Escriba qué debe corregirse.']);

        $p->revision_estado = $d['revision_estado'];
        $p->observacion_revision = $d['revision_estado'] === 'observada' ? $d['observacion'] : null;
        $p->revisado_por = $request->user()->id;
        $p->revisado_en = now();
        if ($d['revision_estado'] === 'observada' && $p->estado === 'publicado') {
            $p->estado = 'borrador'; // el CHECK del esquema no permite publicado sin aprobación
        }
        $p->save();
        Auditoria::registrar($request, 'g6.producto.revisar', 'pn_productos', $id, ['resultado' => $d['revision_estado']], self::BLOQUE);

        return response()->json($p->fresh());
    }

    /** PATCH /api/g6/admin/items/{id}/disponibilidad  { estado?: publicado|oculto|agotado|borrador, stock?: int } */
    public function disponibilidad(Request $request, int $id): JsonResponse
    {
        $p = $this->producto($id);
        $d = $request->validate([
            'estado' => ['nullable', Rule::in(['borrador', 'publicado', 'oculto', 'agotado'])],
            'stock' => ['nullable', 'integer', 'min:0', 'max:99999'],
        ]);

        if (array_key_exists('stock', $d) && $d['stock'] !== null) {
            $p->stock = (int) $d['stock'];
        }
        $nuevo = $d['estado'] ?? $p->estado;

        if ($nuevo === 'publicado') {
            if ($p->revision_estado !== 'aprobada') {
                return response()->json(['message' => 'Para publicar, el producto debe estar aprobado en la revisión.'], 422);
            }
            if ($p->stock <= 0) {
                return response()->json(['message' => 'Para publicar, ingrese un stock mayor a 0.'], 422);
            }
        }
        $p->estado = $nuevo;
        // Con el stock en 0 se marca agotado; al reponer, vuelve a publicarse si estaba agotado y está aprobado.
        $this->ajustarStock($p, $d['estado'] ?? null);
        $p->save();
        Auditoria::registrar($request, 'g6.producto.disponibilidad', 'pn_productos', $id, ['estado' => $p->estado, 'stock' => $p->stock], self::BLOQUE);

        return response()->json($p->fresh());
    }

    /** DELETE /api/g6/admin/items/{id}: borra si nunca fue pedido; si ya tiene pedidos solo lo oculta. */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $p = $this->producto($id);

        if (DB::table('pn_pedido_detalles')->where('id_producto', $id)->exists()) {
            $p->update(['estado' => 'oculto']);
            Auditoria::registrar($request, 'g6.producto.ocultar', 'pn_productos', $id, [], self::BLOQUE);

            return response()->json(['message' => 'El producto ya tiene pedidos, por eso se ocultó en lugar de borrarse.', 'oculto' => true]);
        }

        $base = Storage::disk('public')->url('');
        foreach ($p->imagenes()->get() as $img) {
            if (str_starts_with($img->url_imagen, $base)) {
                Storage::disk('public')->delete(substr($img->url_imagen, strlen($base)));
            }
        }
        $p->delete();
        Auditoria::registrar($request, 'g6.producto.eliminar', 'pn_productos', $id, ['nombre' => $p->nombre], self::BLOQUE);

        return response()->json(['message' => 'Producto eliminado.']);
    }

    /** GET /api/g6/admin/emprendedores: los del bloque 6 que se pueden elegir al crear un producto. */
    public function emprendedores(): JsonResponse
    {
        return response()->json(DB::table('emprendedores as e')
            ->where('e.id_bloque', self::BLOQUE)->where('e.estado', '<>', 'suspendido')
            ->orderBy('e.codigo')
            ->get(['e.id_emprendedor', 'e.codigo', 'e.nombre_emprendimiento', 'e.estado']));
    }

    /** GET /api/g6/admin/ingredientes */
    public function ingredientes(): JsonResponse
    {
        return response()->json(DB::table('ingredientes')->orderBy('nombre')->get(['id_ingrediente', 'nombre', 'es_alergeno']));
    }

    // ------------------------------------------------------------------ INTERNOS

    private function producto(int $id): Producto
    {
        return Producto::whereIn('id_emprendedor', fn ($q) => $q->select('id_emprendedor')->from('emprendedores')->where('id_bloque', self::BLOQUE))->findOrFail($id);
    }

    private function reglas(bool $crear): array
    {
        $req = $crear ? 'required' : 'sometimes';

        return [
            'id_emprendedor' => [$crear ? 'required' : 'prohibited', 'integer', Rule::exists('emprendedores', 'id_emprendedor')
                ->where(fn ($q) => $q->where('id_bloque', self::BLOQUE)->where('estado', '<>', 'suspendido'))],
            'id_categoria' => ['nullable', 'integer', Rule::exists('categorias', 'id_categoria')->where('id_bloque', self::BLOQUE)],
            'nombre' => [$req, 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:2000'],
            'presentacion' => ['nullable', 'string', 'max:80'],
            'usos_tradicionales' => ['nullable', 'string', 'max:2000'],
            'advertencias' => ['nullable', 'string', 'max:500'],
            'precio' => [$req, 'numeric', 'min:0', 'max:99999'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:99999'],
            'ingredientes' => ['sometimes', 'array', 'max:30'],
            'ingredientes.*' => ['integer', 'exists:ingredientes,id_ingrediente'],
        ];
    }

    private function mensajes(): array
    {
        return [
            'id_emprendedor.exists' => 'Elija un emprendedor del bloque Productos Naturales.',
            'nombre.required' => 'Escriba el nombre del producto.',
            'precio.required' => 'Escriba el precio.',
        ];
    }

    private function sinPromesas(array $d): void
    {
        foreach (['nombre', 'descripcion', 'usos_tradicionales'] as $campo) {
            if (! empty($d[$campo]) && preg_match(self::PROMESAS, $d[$campo])) {
                abort(response()->json([
                    'message' => 'Evite promesas de curación. Describa el uso tradicional (por ejemplo: «se usa tradicionalmente como infusión»).',
                    'errors' => [$campo => ['Evite promesas de curación; describa el uso tradicional.']],
                ], 422));
            }
        }
    }

    /** Stock 0 ⇒ agotado; reponer stock de un producto agotado y aprobado ⇒ publicado (salvo que se pida otro estado). */
    private function ajustarStock(Producto $p, ?string $estadoPedido = null): void
    {
        if ($p->stock <= 0 && $p->estado === 'publicado') {
            $p->estado = 'agotado';
        } elseif ($p->stock > 0 && $p->estado === 'agotado' && $estadoPedido === null && $p->revision_estado === 'aprobada') {
            $p->estado = 'publicado';
        }
    }

    private function sincronizarIngredientes(int $idProducto, array $ids): void
    {
        $ids = collect($ids)->map(fn ($x) => (int) $x)->unique()->values();
        DB::table('pn_producto_ingredientes')->where('id_producto', $idProducto)->delete();
        if ($ids->isNotEmpty()) {
            DB::table('pn_producto_ingredientes')->insert($ids->map(fn ($i) => ['id_producto' => $idProducto, 'id_ingrediente' => $i])->all());
        }
    }

    private function slugUnico(int $idEmprendedor, string $nombre, ?int $ignorar = null): string
    {
        $base = Str::slug($nombre) ?: 'producto';
        $slug = $base;
        $n = 2;
        while (DB::table('pn_productos')->where('id_emprendedor', $idEmprendedor)->where('slug', $slug)
            ->when($ignorar, fn ($q) => $q->where('id_producto', '<>', $ignorar))->exists()) {
            $slug = "{$base}-{$n}";
            $n++;
        }

        return $slug;
    }
}
