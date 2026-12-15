<?php

namespace App\Modules\G1_Artesanias\Http\Controllers\Admin;

use App\Modules\Core\Models\Auditoria;
use App\Modules\G1_Artesanias\Http\Controllers\G1Controller;
use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Panel G1: categorías y materiales del bloque (tablas comunes "categorias" y "materiales",
 * siempre filtradas por id_bloque = 1).
 */
class CatalogoAdminController extends G1Controller
{
    /** GET /api/g1/admin/categorias */
    public function categorias(): JsonResponse
    {
        $lista = DB::table('categorias as c')
            ->where('c.id_bloque', G1::BLOQUE)
            ->orderBy('c.nombre')
            ->get(['c.id_categoria', 'c.nombre', 'c.slug', 'c.descripcion', 'c.activo'])
            ->map(function ($c) {
                $c->total_productos = DB::table('art_productos')->where('id_categoria', $c->id_categoria)->count();

                return $c;
            });

        return response()->json([
            'categorias' => $lista,
            'materiales' => DB::table('materiales')->where('id_bloque', G1::BLOQUE)->orderBy('nombre')->get(['id_material', 'nombre']),
        ]);
    }

    /** POST /api/g1/admin/categorias */
    public function crearCategoria(Request $request): JsonResponse
    {
        $datos = $this->validarCategoria($request);
        $id = DB::table('categorias')->insertGetId([
            'id_bloque' => G1::BLOQUE,
            'nombre' => $datos['nombre'],
            'slug' => G1::slugUnico($datos['nombre'], 'categorias', ['id_bloque' => G1::BLOQUE]),
            'descripcion' => $datos['descripcion'] ?? null,
            'activo' => 1,
        ]);
        Auditoria::registrar($request, 'g1.categoria.crear', 'categorias', $id, [], G1::BLOQUE);

        return $this->categorias();
    }

    /** PUT /api/g1/admin/categorias/{id} */
    public function editarCategoria(Request $request, int $id): JsonResponse
    {
        $this->categoria($id);
        $datos = $this->validarCategoria($request, $id);
        DB::table('categorias')->where('id_categoria', $id)->update([
            'nombre' => $datos['nombre'],
            'slug' => G1::slugUnico($datos['nombre'], 'categorias', ['id_bloque' => G1::BLOQUE], ['id_categoria', $id]),
            'descripcion' => $datos['descripcion'] ?? null,
            'activo' => (int) ($datos['activo'] ?? 1),
        ]);
        Auditoria::registrar($request, 'g1.categoria.editar', 'categorias', $id, [], G1::BLOQUE);

        return $this->categorias();
    }

    /** DELETE /api/g1/admin/categorias/{id} — solo si no tiene productos. */
    public function borrarCategoria(Request $request, int $id): JsonResponse
    {
        $this->categoria($id);
        if (DB::table('art_productos')->where('id_categoria', $id)->exists()) {
            return response()->json(['message' => 'Esta categoría tiene productos. Cámbielos de categoría o desactívela en vez de borrarla.'], 422);
        }
        DB::table('categorias')->where('id_categoria', $id)->delete();
        Auditoria::registrar($request, 'g1.categoria.borrar', 'categorias', $id, [], G1::BLOQUE);

        return $this->categorias();
    }

    /** POST /api/g1/admin/materiales */
    public function crearMaterial(Request $request): JsonResponse
    {
        $datos = $this->validar($request, ['nombre' => ['required', 'string', 'max:80']], ['nombre' => 'el nombre del material']);
        $nombre = trim($datos['nombre']);

        if (! DB::table('materiales')->where('id_bloque', G1::BLOQUE)->where('nombre', $nombre)->exists()) {
            DB::table('materiales')->insert(['id_bloque' => G1::BLOQUE, 'nombre' => $nombre]);
        }

        return $this->categorias();
    }

    private function validarCategoria(Request $request, ?int $excepto = null): array
    {
        $datos = $this->validar($request, [
            'nombre' => ['required', 'string', 'max:80'],
            'descripcion' => ['nullable', 'string', 'max:255'],
            'activo' => ['nullable', 'boolean'],
        ], ['nombre' => 'el nombre de la categoría', 'descripcion' => 'la descripción', 'activo' => 'si está activa']);

        $repetida = DB::table('categorias')->where('id_bloque', G1::BLOQUE)->where('nombre', trim($datos['nombre']))
            ->when($excepto, fn ($q) => $q->where('id_categoria', '!=', $excepto))->exists();
        abort_if($repetida, 422, 'Ya existe una categoría con ese nombre.');

        return $datos;
    }

    private function categoria(int $id): void
    {
        abort_unless(DB::table('categorias')->where('id_categoria', $id)->where('id_bloque', G1::BLOQUE)->exists(),
            404, 'Esa categoría no pertenece a Artesanías.');
    }
}
