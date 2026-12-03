<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\G2_Gastronomia\Models\Menu;
use App\Modules\G2_Gastronomia\Support\Bloque2;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

/** Menús del día o permanentes. Todos los platos del menú deben ser del mismo emprendedor. */
class MenuController extends Controller
{
    private const CON_PLATOS = 'platos:gas_platos.id_plato,nombre,estado';

    /** GET /api/g2/menus — menús vigentes (de hoy o permanentes) de emprendedores públicos. */
    public function publicos(): JsonResponse
    {
        $menus = Menu::with([self::CON_PLATOS])
            ->join('v_emprendedores_publicos as e', 'e.id_emprendedor', '=', 'gas_menus.id_emprendedor')
            ->where('e.id_bloque', Bloque2::ID)->where('gas_menus.activo', 1)
            ->where(fn ($q) => $q->whereNull('gas_menus.fecha')->orWhere('gas_menus.fecha', now()->toDateString()))
            ->orderByRaw('gas_menus.fecha IS NULL')->orderBy('e.nombre_emprendimiento')
            ->get(['gas_menus.*', 'e.nombre_emprendimiento', 'e.slug as slug_emprendedor']);

        return response()->json($menus);
    }

    /** GET /api/g2/admin/menus?emprendedor= */
    public function index(Request $request): JsonResponse
    {
        return response()->json(
            Menu::with([self::CON_PLATOS])
                ->join('emprendedores as e', 'e.id_emprendedor', '=', 'gas_menus.id_emprendedor')
                ->where('e.id_bloque', Bloque2::ID)
                ->when($request->query('emprendedor'), fn ($q, $v) => $q->where('gas_menus.id_emprendedor', (int) $v))
                ->orderByDesc('gas_menus.activo')->orderByDesc('gas_menus.fecha')->orderBy('gas_menus.nombre')
                ->get(['gas_menus.*', 'e.nombre_emprendimiento', 'e.codigo as codigo_emprendedor'])
        );
    }

    /** POST /api/g2/admin/menus */
    public function store(Request $request): JsonResponse
    {
        $datos = $this->validar($request);
        $menu = DB::transaction(function () use ($datos) {
            $menu = Menu::create(collect($datos)->except('platos')->all());
            $this->sincronizar($menu, $datos['platos']);

            return $menu;
        });
        Auditoria::registrar($request, 'g2.menu.crear', 'gas_menus', $menu->id_menu, [], Bloque2::ID);

        return response()->json($menu->load(self::CON_PLATOS), 201);
    }

    /** PUT /api/g2/admin/menus/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $menu = $this->menuDelBloque($id);
        $datos = $this->validar($request);
        DB::transaction(function () use ($menu, $datos) {
            $menu->update(collect($datos)->except('platos')->all());
            $this->sincronizar($menu, $datos['platos']);
        });
        Auditoria::registrar($request, 'g2.menu.editar', 'gas_menus', $menu->id_menu, [], Bloque2::ID);

        return response()->json($menu->fresh(self::CON_PLATOS));
    }

    /** DELETE /api/g2/admin/menus/{id} */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->menuDelBloque($id)->delete();
        Auditoria::registrar($request, 'g2.menu.borrar', 'gas_menus', $id, [], Bloque2::ID);

        return response()->json(['message' => 'Menú eliminado.']);
    }

    private function menuDelBloque(int $id): Menu
    {
        $menu = Menu::whereKey($id)
            ->whereIn('id_emprendedor', DB::table('emprendedores')->where('id_bloque', Bloque2::ID)->select('id_emprendedor'))
            ->first();
        abort_unless($menu, 404, 'Menú no encontrado.');

        return $menu;
    }

    private function validar(Request $request): array
    {
        $datos = $request->validate([
            'id_emprendedor' => ['required', 'integer', Bloque2::reglaEmprendedor()],
            'nombre' => ['required', 'string', 'min:3', 'max:120'],
            'fecha' => ['nullable', 'date'],
            'precio' => ['required', 'numeric', 'min:0', 'max:9999'],
            'activo' => ['sometimes', 'boolean'],
            'platos' => ['required', 'array', 'min:1', 'max:12'],
            'platos.*.id_plato' => ['required', 'integer', 'distinct'],
            'platos.*.tiempo' => ['required', Rule::in(Bloque2::TIEMPOS_MENU)],
        ], [
            'id_emprendedor.exists' => 'Elige una cocinera o cocinero del bloque de Gastronomía.',
            'platos.required' => 'Agrega al menos un plato al menú.',
            'platos.*.id_plato.distinct' => 'Un plato está repetido.',
        ]);

        $ids = collect($datos['platos'])->pluck('id_plato');
        $validos = DB::table('gas_platos')->whereIn('id_plato', $ids)->where('id_emprendedor', $datos['id_emprendedor'])->count();
        if ($validos !== $ids->count()) {
            throw ValidationException::withMessages(['platos' => 'Todos los platos del menú deben ser de la misma cocinera o cocinero.']);
        }

        return $datos;
    }

    private function sincronizar(Menu $menu, array $platos): void
    {
        $menu->platos()->sync(collect($platos)->mapWithKeys(fn ($p) => [$p['id_plato'] => ['tiempo' => $p['tiempo']]])->all());
    }
}
