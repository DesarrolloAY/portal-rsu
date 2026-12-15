<?php

namespace App\Modules\G3_Munecas\Http\Controllers;

use App\Modules\Core\Models\Auditoria;
use App\Modules\G3_Munecas\Support\G3;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class ProductoController extends \App\Http\Controllers\Controller
{
    private const MAX_FOTOS = 12;

    public function opciones(): JsonResponse
    {
        return response()->json([
            'emprendedores' => DB::table('emprendedores')
                ->where('id_bloque', G3::BLOQUE)
                ->orderBy('nombre_publico')
                ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'estado']),
            'categorias' => DB::table('categorias')
                ->where('id_bloque', G3::BLOQUE)
                ->where('activo', 1)
                ->orderBy('nombre')
                ->get(['id_categoria', 'nombre']),
            'materiales' => DB::table('materiales')
                ->where('id_bloque', G3::BLOQUE)
                ->orderBy('nombre')
                ->get(['id_material', 'nombre']),
        ]);
    }

    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));
        $lista = DB::table('mun_productos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('e.id_bloque', G3::BLOQUE)
            ->when($request->query('estado'), fn ($query, $estado) => $query->where('p.estado', $estado))
            ->when($request->query('emprendedor'), fn ($query, $id) => $query->where('p.id_emprendedor', (int) $id))
            ->when($q !== '', fn ($query) => $query->where('p.nombre', 'like', "%{$q}%"))
            ->orderByDesc('p.updated_at')
            ->select('p.id_producto', 'p.nombre', 'p.precio', 'p.stock', 'p.personalizable', 'p.estado', 'p.updated_at',
                'e.id_emprendedor', 'e.nombre_publico', 'c.nombre as categoria')
            ->selectSub(DB::table('mun_producto_imagenes as i')
                ->whereColumn('i.id_producto', 'p.id_producto')
                ->orderByDesc('i.es_principal')
                ->orderBy('i.orden')
                ->limit(1)
                ->select('i.url_imagen'), 'imagen')
            ->paginate(20);

        return response()->json($lista);
    }

    public function show(int $id): JsonResponse
    {
        $producto = $this->producto($id);

        return response()->json([
            'producto' => $producto,
            'imagenes' => DB::table('mun_producto_imagenes')
                ->where('id_producto', $id)
                ->orderByDesc('es_principal')
                ->orderBy('orden')
                ->get(),
            'materiales' => DB::table('mun_producto_materiales')
                ->where('id_producto', $id)
                ->pluck('id_material'),
            'en_pedidos' => DB::table('mun_pedido_detalles')->where('id_producto', $id)->exists(),
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $datos = $this->datos($request);
        $materiales = $datos['materiales'] ?? [];
        unset($datos['materiales']);
        $datos['slug'] = G3::slugUnico($datos['nombre'], $datos['id_emprendedor']);

        $id = DB::transaction(function () use ($datos, $materiales) {
            $id = DB::table('mun_productos')->insertGetId($datos);
            $this->guardarMateriales($id, $materiales);
            return $id;
        });

        Auditoria::registrar($request, 'g3.producto.crear', 'mun_productos', $id, [], G3::BLOQUE);

        return response()->json(['id_producto' => $id] + $this->show($id)->getData(true), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $actual = $this->producto($id);
        $datos = $this->datos($request);
        $materiales = $datos['materiales'] ?? [];
        unset($datos['materiales']);

        if ($datos['nombre'] !== $actual->nombre || (int) $datos['id_emprendedor'] !== (int) $actual->id_emprendedor) {
            $datos['slug'] = G3::slugUnico($datos['nombre'], $datos['id_emprendedor'], $id);
        }

        DB::transaction(function () use ($id, $datos, $materiales) {
            DB::table('mun_productos')->where('id_producto', $id)->update($datos);
            $this->guardarMateriales($id, $materiales);
        });

        Auditoria::registrar($request, 'g3.producto.editar', 'mun_productos', $id, [], G3::BLOQUE);

        return $this->show($id);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->producto($id);

        if (DB::table('mun_pedido_detalles')->where('id_producto', $id)->exists()) {
            DB::table('mun_productos')->where('id_producto', $id)->update(['estado' => 'oculto']);
            Auditoria::registrar($request, 'g3.producto.ocultar', 'mun_productos', $id, [], G3::BLOQUE);
            return response()->json(['message' => 'Este producto ya aparece en pedidos, así que se ocultó.', 'oculto' => true]);
        }

        $fotos = DB::table('mun_producto_imagenes')->where('id_producto', $id)->pluck('url_imagen');
        DB::table('mun_productos')->where('id_producto', $id)->delete();
        $fotos->each(fn ($url) => G3::borrarImagen($url));
        Auditoria::registrar($request, 'g3.producto.borrar', 'mun_productos', $id, [], G3::BLOQUE);

        return response()->json(['message' => 'Producto borrado.', 'oculto' => false]);
    }

    public function subirFotos(Request $request, int $id): JsonResponse
    {
        $producto = $this->producto($id);
        $request->validate([
            'fotos' => ['required', 'array', 'min:1', 'max:' . self::MAX_FOTOS],
            'fotos.*' => G3::IMAGEN,
        ]);

        $actuales = DB::table('mun_producto_imagenes')->where('id_producto', $id)->count();
        if ($actuales + count($request->file('fotos')) > self::MAX_FOTOS) {
            return response()->json(['message' => 'Cada producto admite hasta 12 fotos.'], 422);
        }

        $orden = (int) DB::table('mun_producto_imagenes')->where('id_producto', $id)->max('orden');
        foreach ($request->file('fotos') as $foto) {
            DB::table('mun_producto_imagenes')->insert([
                'id_producto' => $id,
                'url_imagen' => G3::guardarImagen($foto, 'productos'),
                'texto_alternativo' => $producto->nombre,
                'es_principal' => $actuales === 0 ? 1 : 0,
                'orden' => ++$orden,
            ]);
            $actuales++;
        }

        return $this->show($id);
    }

    public function principal(int $id): JsonResponse
    {
        $foto = $this->foto($id);
        DB::table('mun_producto_imagenes')->where('id_producto', $foto->id_producto)->update(['es_principal' => 0]);
        DB::table('mun_producto_imagenes')->where('id_imagen', $id)->update(['es_principal' => 1]);

        return $this->show($foto->id_producto);
    }

    public function borrarFoto(int $id): JsonResponse
    {
        $foto = $this->foto($id);
        DB::table('mun_producto_imagenes')->where('id_imagen', $id)->delete();
        G3::borrarImagen($foto->url_imagen);

        if ($foto->es_principal) {
            $siguiente = DB::table('mun_producto_imagenes')
                ->where('id_producto', $foto->id_producto)
                ->orderBy('orden')
                ->value('id_imagen');
            if ($siguiente) {
                DB::table('mun_producto_imagenes')->where('id_imagen', $siguiente)->update(['es_principal' => 1]);
            }
        }

        return $this->show($foto->id_producto);
    }

    private function datos(Request $request): array
    {
        $emprendedores = DB::table('emprendedores')->where('id_bloque', G3::BLOQUE)->pluck('id_emprendedor');
        $categorias = DB::table('categorias')->where('id_bloque', G3::BLOQUE)->pluck('id_categoria');
        $materiales = DB::table('materiales')->where('id_bloque', G3::BLOQUE)->pluck('id_material');

        $datos = $request->validate([
            'id_emprendedor' => ['required', 'integer', Rule::in($emprendedores)],
            'id_categoria' => ['nullable', 'integer', Rule::in($categorias)],
            'nombre' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:5000'],
            'medidas' => ['nullable', 'string', 'max:60'],
            'edad_recomendada' => ['nullable', 'string', 'max:40'],
            'advertencia_seguridad' => ['nullable', 'string', 'max:255'],
            'precio' => ['required', 'numeric', 'min:0', 'max:99999999'],
            'stock' => ['required', 'integer', 'min:0', 'max:100000'],
            'personalizable' => ['required', 'boolean'],
            'estado' => ['required', 'in:borrador,publicado,agotado,oculto'],
            'materiales' => ['nullable', 'array'],
            'materiales.*' => ['integer', Rule::in($materiales)],
        ]);

        $datos['personalizable'] = (int) $datos['personalizable'];
        return $datos;
    }

    private function guardarMateriales(int $idProducto, array $materiales): void
    {
        DB::table('mun_producto_materiales')->where('id_producto', $idProducto)->delete();
        foreach (array_unique($materiales) as $idMaterial) {
            DB::table('mun_producto_materiales')->insert(['id_producto' => $idProducto, 'id_material' => $idMaterial]);
        }
    }

    private function producto(int $id): object
    {
        $producto = DB::table('mun_productos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('p.id_producto', $id)
            ->where('e.id_bloque', G3::BLOQUE)
            ->first(['p.*']);
        abort_unless($producto, 404, 'Ese producto no existe en Muñecas.');

        return $producto;
    }

    private function foto(int $id): object
    {
        $foto = DB::table('mun_producto_imagenes')->where('id_imagen', $id)->first();
        abort_unless($foto, 404, 'Esa foto no existe.');
        $this->producto($foto->id_producto);
        return $foto;
    }
}
