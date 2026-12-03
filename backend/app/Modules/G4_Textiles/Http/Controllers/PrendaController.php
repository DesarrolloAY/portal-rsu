<?php

namespace App\Modules\G4_Textiles\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;
use App\Modules\G4_Textiles\Models\Categoria;
use App\Modules\G4_Textiles\Models\Material;
use App\Modules\G4_Textiles\Models\TexColor;
use App\Modules\G4_Textiles\Models\TexProducto;
use App\Modules\G4_Textiles\Models\TexProductoImagen;
use App\Modules\G4_Textiles\Models\TexTalla;
use App\Modules\G4_Textiles\Models\TexVariante;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/**
 * Catálogo y administración del Grupo 4 (Textiles y Cuero).
 * Hereda index/show/adminIndex genéricos de ModuloCatalogoController y agrega aquí
 * todo lo específico de la prenda: CRUD, variantes (talla/color), imágenes y materiales.
 */
class PrendaController extends ModuloCatalogoController
{
    protected string $tipo = 'tex_producto';

    private const BLOQUE = 4;

    /** GET /api/g4/catalogo/{id} — como el del núcleo, pero con variantes y materiales. */
    public function show(int $id): JsonResponse
    {
        $publico = DB::table('v_catalogo_portal')->where('tipo_item', $this->tipo)->where('id_item', $id)->first();
        abort_unless($publico, 404, 'Esta prenda no está disponible.');

        $producto = TexProducto::findOrFail($id);

        return response()->json([
            'item' => $producto,
            'resumen' => $publico,
            'imagenes' => $producto->imagenes()->get(['url_imagen', 'texto_alternativo', 'es_principal']),
            'variantes' => $producto->variantes()
                ->where('activo', 1)
                ->with(['talla:id_talla,codigo', 'color:id_color,nombre,hex'])
                ->get(['id_variante', 'id_talla', 'id_color', 'precio_adicional', 'stock']),
            'materiales' => $producto->materiales()->get(['materiales.id_material', 'materiales.nombre']),
            'emprendedor' => DB::table('v_emprendedores_publicos')->where('id_emprendedor', $publico->id_emprendedor)
                ->first(['id_emprendedor', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'foto_perfil',
                    'calificacion_promedio', 'total_comentarios']),
        ]);
    }

    /** GET /api/g4/tallas — catálogo compartido, solo lectura. */
    public function tallas(): JsonResponse
    {
        return response()->json(TexTalla::orderBy('orden')->get());
    }

    /** GET /api/g4/colores — catálogo compartido, solo lectura. */
    public function colores(): JsonResponse
    {
        return response()->json(TexColor::orderBy('nombre')->get());
    }

    /** GET /api/g4/categorias — categorías propias del bloque 4. */
    public function categorias(): JsonResponse
    {
        return response()->json(Categoria::where('activo', 1)->orderBy('nombre')->get());
    }

    /** GET /api/g4/materiales — materiales propios del bloque 4. */
    public function materialesDisponibles(): JsonResponse
    {
        return response()->json(Material::orderBy('nombre')->get());
    }

    /** POST /api/g4/admin/categorias */
    public function storeCategoria(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'max:80'],
            'descripcion' => ['nullable', 'string', 'max:255'],
        ]);

        $categoria = Categoria::create([
            ...$datos,
            'slug' => Str::slug($datos['nombre']),
            'activo' => true,
        ]);

        return response()->json($categoria, 201);
    }

    /** POST /api/g4/admin/materiales */
    public function storeMaterial(Request $request): JsonResponse
    {
        $datos = $request->validate(['nombre' => ['required', 'string', 'max:80']]);

        return response()->json(Material::create($datos), 201);
    }

    /** POST /api/g4/admin/productos */
    public function store(Request $request): JsonResponse
    {
        $datos = $this->validarProducto($request);
        $datos['slug'] = $this->slugUnico($datos['nombre'], (int) $datos['id_emprendedor']);

        $producto = TexProducto::create($datos);

        return response()->json($producto->fresh(), 201);
    }

    /** PUT /api/g4/admin/productos/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $datos = $this->validarProducto($request, $producto);

        if ($datos['nombre'] !== $producto->nombre) {
            $datos['slug'] = $this->slugUnico($datos['nombre'], (int) $datos['id_emprendedor'], $producto->id_producto);
        }

        $producto->update($datos);

        return response()->json($producto->fresh());
    }

    /** PATCH /api/g4/admin/productos/{id}/estado  { estado } */
    public function cambiarEstado(Request $request, int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $datos = $request->validate(['estado' => ['required', Rule::in(TexProducto::ESTADOS)]]);
        $producto->update($datos);

        return response()->json($producto->fresh());
    }

    /**
     * DELETE /api/g4/admin/productos/{id}
     * Si la prenda ya tiene pedidos, no se borra (rompería el historial del cliente):
     * se oculta en su lugar.
     */
    public function destroy(int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);

        $tienePedidos = DB::table('tex_pedido_detalles')->where('id_producto', $id)->exists();
        if ($tienePedidos) {
            $producto->update(['estado' => 'oculto']);

            return response()->json(['mensaje' => 'Esta prenda ya tiene pedidos: se ocultó en vez de borrarla.', 'item' => $producto->fresh()]);
        }

        $producto->delete();

        return response()->json(['mensaje' => 'Prenda eliminada.'], 200);
    }

    /** POST /api/g4/admin/productos/{id}/variantes */
    public function storeVariante(Request $request, int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $datos = $this->validarVariante($request);

        try {
            $variante = $producto->variantes()->create($datos);
        } catch (\Illuminate\Database\QueryException $e) {
            throw ValidationException::withMessages(['id_talla' => 'Ya existe una variante con esa talla y color.']);
        }

        return response()->json($variante->fresh(), 201);
    }

    /** PUT /api/g4/admin/productos/{id}/variantes/{variante} */
    public function updateVariante(Request $request, int $id, int $variante): JsonResponse
    {
        $this->productoDelBloque($id);
        $modelo = TexVariante::where('id_producto', $id)->findOrFail($variante);
        $datos = $this->validarVariante($request);
        $modelo->update($datos);

        return response()->json($modelo->fresh());
    }

    /** DELETE /api/g4/admin/productos/{id}/variantes/{variante} */
    public function destroyVariante(int $id, int $variante): JsonResponse
    {
        $this->productoDelBloque($id);
        $modelo = TexVariante::where('id_producto', $id)->findOrFail($variante);

        if (DB::table('tex_pedido_detalles')->where('id_variante', $variante)->exists()) {
            $modelo->update(['activo' => false, 'stock' => 0]);

            return response()->json(['mensaje' => 'Esta variante ya tiene pedidos: se desactivó en vez de borrarla.']);
        }

        $modelo->delete();

        return response()->json(['mensaje' => 'Variante eliminada.']);
    }

    /** POST /api/g4/admin/productos/{id}/imagenes */
    public function storeImagen(Request $request, int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $datos = $request->validate([
            'url_imagen' => ['required', 'string', 'max:255'],
            'texto_alternativo' => ['required', 'string', 'max:150'],
            'es_principal' => ['sometimes', 'boolean'],
        ]);
        $datos['orden'] = ($producto->imagenes()->max('orden') ?? 0) + 1;

        if (! empty($datos['es_principal'])) {
            $producto->imagenes()->update(['es_principal' => false]);
        }

        $imagen = $producto->imagenes()->create($datos);

        return response()->json($imagen->fresh(), 201);
    }

    /** PATCH /api/g4/admin/productos/{id}/imagenes/{imagen}/principal */
    public function marcarImagenPrincipal(int $id, int $imagen): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $producto->imagenes()->update(['es_principal' => false]);
        TexProductoImagen::where('id_producto', $id)->findOrFail($imagen)->update(['es_principal' => true]);

        return response()->json(['mensaje' => 'Imagen principal actualizada.']);
    }

    /** DELETE /api/g4/admin/productos/{id}/imagenes/{imagen} */
    public function destroyImagen(int $id, int $imagen): JsonResponse
    {
        $this->productoDelBloque($id);
        TexProductoImagen::where('id_producto', $id)->findOrFail($imagen)->delete();

        return response()->json(['mensaje' => 'Imagen eliminada.']);
    }

    /** PUT /api/g4/admin/productos/{id}/materiales  { materiales: [id_material, ...] } */
    public function sincronizarMateriales(Request $request, int $id): JsonResponse
    {
        $producto = $this->productoDelBloque($id);
        $datos = $request->validate([
            'materiales' => ['required', 'array'],
            'materiales.*' => ['integer', Rule::exists('materiales', 'id_material')->where('id_bloque', self::BLOQUE)],
        ]);

        $producto->materiales()->sync($datos['materiales']);

        return response()->json($producto->materiales()->get(['materiales.id_material', 'materiales.nombre']));
    }

    /** Valida los campos del formulario de prenda (alta o edición). */
    private function validarProducto(Request $request, ?TexProducto $actual = null): array
    {
        return $request->validate([
            'id_emprendedor' => [
                'required', 'integer',
                Rule::exists('emprendedores', 'id_emprendedor')->where('id_bloque', self::BLOQUE),
            ],
            'id_categoria' => ['nullable', 'integer', Rule::exists('categorias', 'id_categoria')->where('id_bloque', self::BLOQUE)],
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string'],
            'fibra' => ['nullable', 'string', 'max:80'],
            'cuidados' => ['nullable', 'string', 'max:255'],
            'precio_base' => ['required', 'numeric', 'min:0'],
            'estado' => ['sometimes', Rule::in(TexProducto::ESTADOS)],
        ]);
    }

    private function validarVariante(Request $request): array
    {
        return $request->validate([
            'id_talla' => ['nullable', 'integer', Rule::exists('tex_tallas', 'id_talla')],
            'id_color' => ['nullable', 'integer', Rule::exists('tex_colores', 'id_color')],
            'sku' => ['nullable', 'string', 'max:40'],
            'precio_adicional' => ['sometimes', 'numeric', 'min:0'],
            'stock' => ['required', 'integer', 'min:0'],
            'activo' => ['sometimes', 'boolean'],
        ]);
    }

    /** Busca la prenda garantizando que pertenezca a un emprendedor del bloque 4. */
    private function productoDelBloque(int $id): TexProducto
    {
        return TexProducto::whereHas(
            'emprendedor',
            fn ($w) => $w->where('id_bloque', self::BLOQUE),
        )->findOrFail($id);
    }

    private function slugUnico(string $nombre, int $idEmprendedor, ?int $ignorarId = null): string
    {
        $base = Str::slug($nombre);
        $slug = $base;
        $i = 1;

        while (
            TexProducto::where('id_emprendedor', $idEmprendedor)->where('slug', $slug)
                ->when($ignorarId, fn ($w, $id) => $w->where('id_producto', '!=', $id))
                ->exists()
        ) {
            $slug = "{$base}-" . ++$i;
        }

        return $slug;
    }
}
