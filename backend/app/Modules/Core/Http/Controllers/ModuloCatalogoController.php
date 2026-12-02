<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Support\ModuloRegistry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Base que heredan los controladores de catálogo de G1..G6.
 * Cada grupo solo define $tipo y puede sobrescribir o añadir métodos en SU controlador.
 *
 *   - index / show       → público, solo lo visible (v_catalogo_portal)
 *   - adminIndex         → panel del bloque (requiere module.access): todos los estados
 */
abstract class ModuloCatalogoController extends Controller
{
    /** Clave de ModuloRegistry::TIPOS, ej. 'art_producto'. */
    protected string $tipo;

    protected function cfg(): array
    {
        return ModuloRegistry::get($this->tipo);
    }

    /** GET /api/gN/catalogo?q=&emprendedor= */
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        return response()->json(
            DB::table('v_catalogo_portal')
                ->where('tipo_item', $this->tipo)
                ->when($q !== '', fn ($w) => $w->where('nombre', 'like', "%{$q}%"))
                ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('id_emprendedor', (int) $id))
                ->orderByDesc('created_at')
                ->paginate(12)
        );
    }

    /** GET /api/gN/catalogo/{id} */
    public function show(int $id): JsonResponse
    {
        $cfg = $this->cfg();

        $publico = DB::table('v_catalogo_portal')->where('tipo_item', $this->tipo)->where('id_item', $id)->first();
        abort_unless($publico, 404, 'Este producto no está disponible.');

        [$tablaImg, $fkImg] = $cfg['imagenes'];

        return response()->json([
            'item' => DB::table($cfg['tabla'])->where($cfg['pk'], $id)->first(),
            'resumen' => $publico,
            'imagenes' => DB::table($tablaImg)->where($fkImg, $id)->orderByDesc('es_principal')->orderBy('orden')
                ->get(['url_imagen', 'texto_alternativo']),
            'emprendedor' => DB::table('v_emprendedores_publicos')->where('id_emprendedor', $publico->id_emprendedor)
                ->first(['id_emprendedor', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'foto_perfil',
                    'calificacion_promedio', 'total_comentarios']),
        ]);
    }

    /** GET /api/gN/admin/items — todos los ítems del bloque, cualquier estado. */
    public function adminIndex(Request $request): JsonResponse
    {
        $cfg = $this->cfg();

        return response()->json(
            DB::table($cfg['tabla'] . ' as i')
                ->join('emprendedores as e', 'e.id_emprendedor', '=', 'i.id_emprendedor')
                ->where('e.id_bloque', $cfg['bloque'])
                ->when($request->query('estado'), fn ($w, $estado) => $w->where('i.estado', $estado))
                ->orderByDesc('i.updated_at')
                ->select('i.*', 'e.nombre_emprendimiento', 'e.codigo as codigo_emprendedor')
                ->paginate(20)
        );
    }
}
