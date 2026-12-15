<?php

namespace App\Modules\G1_Artesanias\Http\Controllers\Admin;

use App\Modules\Core\Models\Auditoria;
use App\Modules\G1_Artesanias\Http\Controllers\G1Controller;
use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Panel del administrador G1: productos (art_productos), sus fotos y materiales.
 */
class ProductoAdminController extends G1Controller
{
    private const MAX_FOTOS = 12;

    /** GET /api/g1/admin/opciones — listas para los formularios. */
    public function opciones(): JsonResponse
    {
        return response()->json([
            'artesanos' => DB::table('emprendedores')->where('id_bloque', G1::BLOQUE)->orderBy('nombre_publico')
                ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'estado']),
            'categorias' => DB::table('categorias')->where('id_bloque', G1::BLOQUE)->where('activo', 1)
                ->orderBy('nombre')->get(['id_categoria', 'nombre']),
            'materiales' => DB::table('materiales')->where('id_bloque', G1::BLOQUE)->orderBy('nombre')
                ->get(['id_material', 'nombre']),
        ]);
    }

    /** GET /api/g1/admin/productos?estado=&emprendedor=&q= */
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        $lista = DB::table('art_productos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('e.id_bloque', G1::BLOQUE)
            ->when($request->query('estado'), fn ($w, $estado) => $w->where('p.estado', $estado))
            ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('p.id_emprendedor', (int) $id))
            ->when($q !== '', fn ($w) => $w->where('p.nombre', 'like', "%{$q}%"))
            ->orderByDesc('p.updated_at')
            ->select('p.id_producto', 'p.nombre', 'p.precio', 'p.stock', 'p.hecho_a_pedido', 'p.estado', 'p.updated_at',
                'e.id_emprendedor', 'e.nombre_publico', 'c.nombre as categoria')
            ->selectSub(DB::table('art_producto_imagenes as i')->whereColumn('i.id_producto', 'p.id_producto')
                ->orderByDesc('i.es_principal')->orderBy('i.orden')->limit(1)->select('i.url_imagen'), 'imagen')
            ->paginate(20);

        return response()->json($lista);
    }

    /** GET /api/g1/admin/productos/{id} */
    public function show(int $id): JsonResponse
    {
        $producto = $this->producto($id);

        return response()->json([
            'producto' => $producto,
            'imagenes' => DB::table('art_producto_imagenes')->where('id_producto', $id)
                ->orderByDesc('es_principal')->orderBy('orden')->get(),
            'materiales' => DB::table('art_producto_materiales')->where('id_producto', $id)->pluck('id_material'),
            'en_pedidos' => DB::table('art_pedido_detalles')->where('id_producto', $id)->exists(),
        ]);
    }

    /** POST /api/g1/admin/productos */
    public function store(Request $request): JsonResponse
    {
        $datos = $this->datos($request);
        $materiales = $datos['materiales'] ?? [];
        unset($datos['materiales']);

        $datos['slug'] = G1::slugUnico($datos['nombre'], 'art_productos', ['id_emprendedor' => $datos['id_emprendedor']]);

        $id = DB::transaction(function () use ($datos, $materiales) {
            $id = DB::table('art_productos')->insertGetId($datos);
            $this->guardarMateriales($id, $materiales);

            return $id;
        });

        Auditoria::registrar($request, 'g1.producto.crear', 'art_productos', $id, [], G1::BLOQUE);

        return response()->json(['id_producto' => $id] + $this->show($id)->getData(true), 201);
    }

    /** PUT /api/g1/admin/productos/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $actual = $this->producto($id);
        $datos = $this->datos($request);
        $materiales = $datos['materiales'] ?? [];
        unset($datos['materiales']);

        if ($datos['nombre'] !== $actual->nombre || (int) $datos['id_emprendedor'] !== (int) $actual->id_emprendedor) {
            $datos['slug'] = G1::slugUnico($datos['nombre'], 'art_productos',
                ['id_emprendedor' => $datos['id_emprendedor']], ['id_producto', $id]);
        }

        DB::transaction(function () use ($id, $datos, $materiales) {
            DB::table('art_productos')->where('id_producto', $id)->update($datos);
            $this->guardarMateriales($id, $materiales);
        });

        Auditoria::registrar($request, 'g1.producto.editar', 'art_productos', $id, [], G1::BLOQUE);

        return $this->show($id);
    }

    /** DELETE /api/g1/admin/productos/{id} — si ya está en pedidos, solo se oculta. */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->producto($id);

        if (DB::table('art_pedido_detalles')->where('id_producto', $id)->exists()) {
            DB::table('art_productos')->where('id_producto', $id)->update(['estado' => 'oculto']);
            Auditoria::registrar($request, 'g1.producto.ocultar', 'art_productos', $id, [], G1::BLOQUE);

            return response()->json(['message' => 'Este producto ya aparece en pedidos, así que se ocultó en vez de borrarse.', 'oculto' => true]);
        }

        $fotos = DB::table('art_producto_imagenes')->where('id_producto', $id)->pluck('url_imagen');
        DB::table('art_productos')->where('id_producto', $id)->delete();
        $fotos->each(fn ($url) => G1::borrarImagen($url));
        Auditoria::registrar($request, 'g1.producto.borrar', 'art_productos', $id, [], G1::BLOQUE);

        return response()->json(['message' => 'Producto borrado.', 'oculto' => false]);
    }

    /** POST /api/g1/admin/productos/{id}/fotos */
    public function subirFotos(Request $request, int $id): JsonResponse
    {
        $producto = $this->producto($id);
        $this->validar($request, [
            'fotos' => ['required', 'array', 'min:1', 'max:' . self::MAX_FOTOS],
            'fotos.*' => G1::IMAGEN,
        ], ['fotos' => 'las fotos', 'fotos.*' => 'cada foto']);

        $actuales = DB::table('art_producto_imagenes')->where('id_producto', $id)->count();
        if ($actuales + count($request->file('fotos')) > self::MAX_FOTOS) {
            return response()->json(['message' => 'Cada producto admite hasta ' . self::MAX_FOTOS . ' fotos. Borre alguna antes de subir más.'], 422);
        }

        $orden = (int) DB::table('art_producto_imagenes')->where('id_producto', $id)->max('orden');
        foreach ($request->file('fotos') as $foto) {
            DB::table('art_producto_imagenes')->insert([
                'id_producto' => $id,
                'url_imagen' => G1::guardarImagen($foto, 'productos'),
                'texto_alternativo' => $producto->nombre,
                'es_principal' => $actuales === 0 ? 1 : 0,
                'orden' => ++$orden,
            ]);
            $actuales++;
        }

        return $this->show($id);
    }

    /** PUT /api/g1/admin/fotos/{id}/principal */
    public function principal(int $id): JsonResponse
    {
        $foto = $this->foto($id);
        DB::table('art_producto_imagenes')->where('id_producto', $foto->id_producto)->update(['es_principal' => 0]);
        DB::table('art_producto_imagenes')->where('id_imagen', $id)->update(['es_principal' => 1]);

        return $this->show($foto->id_producto);
    }

    /** DELETE /api/g1/admin/fotos/{id} */
    public function borrarFoto(int $id): JsonResponse
    {
        $foto = $this->foto($id);
        DB::table('art_producto_imagenes')->where('id_imagen', $id)->delete();
        G1::borrarImagen($foto->url_imagen);

        // Si se borró la principal, la siguiente pasa a serlo.
        if ($foto->es_principal) {
            $siguiente = DB::table('art_producto_imagenes')->where('id_producto', $foto->id_producto)->orderBy('orden')->value('id_imagen');
            if ($siguiente) {
                DB::table('art_producto_imagenes')->where('id_imagen', $siguiente)->update(['es_principal' => 1]);
            }
        }

        return $this->show($foto->id_producto);
    }

    private function datos(Request $request): array
    {
        $artesanos = DB::table('emprendedores')->where('id_bloque', G1::BLOQUE)->pluck('id_emprendedor');
        $categorias = DB::table('categorias')->where('id_bloque', G1::BLOQUE)->pluck('id_categoria');
        $materiales = DB::table('materiales')->where('id_bloque', G1::BLOQUE)->pluck('id_material');

        $datos = $this->validar($request, [
            'id_emprendedor' => ['required', 'integer', Rule::in($artesanos)],
            'id_categoria' => ['nullable', 'integer', Rule::in($categorias)],
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:5000'],
            'tecnica' => ['nullable', 'string', 'max:120'],
            'historia_cultural' => ['nullable', 'string', 'max:10000'],
            'precio' => ['required', 'numeric', 'min:0', 'max:99999999'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'hecho_a_pedido' => ['required', 'boolean'],
            'estado' => ['required', 'in:borrador,publicado,agotado,oculto'],
            'materiales' => ['nullable', 'array'],
            'materiales.*' => ['integer', Rule::in($materiales)],
        ], [
            'id_emprendedor' => 'el artesano',
            'id_categoria' => 'la categoría',
            'nombre' => 'el nombre del producto',
            'descripcion' => 'la descripción',
            'tecnica' => 'la técnica',
            'historia_cultural' => 'la historia de la pieza',
            'precio' => 'el precio',
            'stock' => 'las unidades disponibles',
            'hecho_a_pedido' => 'si se hace a pedido',
            'estado' => 'el estado',
            'materiales' => 'los materiales',
            'materiales.*' => 'el material',
        ]);

        $datos['hecho_a_pedido'] = (int) $datos['hecho_a_pedido'];

        return $datos;
    }

    private function guardarMateriales(int $idProducto, array $materiales): void
    {
        DB::table('art_producto_materiales')->where('id_producto', $idProducto)->delete();
        foreach (array_unique($materiales) as $idMaterial) {
            DB::table('art_producto_materiales')->insert(['id_producto' => $idProducto, 'id_material' => $idMaterial]);
        }
    }

    private function producto(int $id): object
    {
        $producto = DB::table('art_productos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('p.id_producto', $id)
            ->where('e.id_bloque', G1::BLOQUE)
            ->first(['p.*']);
        abort_unless($producto, 404, 'Ese producto no existe en Artesanías.');

        return $producto;
    }

    private function foto(int $id): object
    {
        $foto = DB::table('art_producto_imagenes')->where('id_imagen', $id)->first();
        abort_unless($foto, 404, 'Esa foto no existe.');
        $this->producto($foto->id_producto);

        return $foto;
    }
}
