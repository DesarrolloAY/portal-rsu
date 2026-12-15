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
 * Panel G1: ferias, visitas y talleres de los artesanos (tabla común "eventos_visita").
 */
class EventoAdminController extends G1Controller
{
    /** GET /api/g1/admin/eventos */
    public function index(): JsonResponse
    {
        return response()->json(['eventos' => DB::table('eventos_visita as ev')
            ->leftJoin('emprendedores as e', 'e.id_emprendedor', '=', 'ev.id_emprendedor')
            ->where('ev.id_bloque', G1::BLOQUE)
            ->orderByDesc('ev.fecha_inicio')
            ->get(['ev.*', 'e.nombre_publico'])]);
    }

    /** POST /api/g1/admin/eventos */
    public function store(Request $request): JsonResponse
    {
        $id = DB::table('eventos_visita')->insertGetId($this->datos($request) + ['id_bloque' => G1::BLOQUE]);
        Auditoria::registrar($request, 'g1.evento.crear', 'eventos_visita', $id, [], G1::BLOQUE);

        return $this->index();
    }

    /** PUT /api/g1/admin/eventos/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $this->evento($id);
        DB::table('eventos_visita')->where('id_evento', $id)->update($this->datos($request));
        Auditoria::registrar($request, 'g1.evento.editar', 'eventos_visita', $id, [], G1::BLOQUE);

        return $this->index();
    }

    /** DELETE /api/g1/admin/eventos/{id} */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $this->evento($id);
        DB::table('eventos_visita')->where('id_evento', $id)->delete();
        Auditoria::registrar($request, 'g1.evento.borrar', 'eventos_visita', $id, [], G1::BLOQUE);

        return $this->index();
    }

    private function datos(Request $request): array
    {
        return $this->validar($request, [
            'id_emprendedor' => ['nullable', 'integer',
                Rule::in(DB::table('emprendedores')->where('id_bloque', G1::BLOQUE)->pluck('id_emprendedor'))],
            'tipo' => ['required', 'in:feria,visita,taller,degustacion'],
            'titulo' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:5000'],
            'fecha_inicio' => ['required', 'date'],
            'fecha_fin' => ['nullable', 'date', 'after_or_equal:fecha_inicio'],
            'lugar' => ['nullable', 'string', 'max:150'],
        ], [
            'id_emprendedor' => 'el artesano',
            'tipo' => 'el tipo',
            'titulo' => 'el título',
            'descripcion' => 'la descripción',
            'fecha_inicio' => 'la fecha de inicio',
            'fecha_fin' => 'la fecha de fin',
            'lugar' => 'el lugar',
        ]);
    }

    private function evento(int $id): void
    {
        abort_unless(DB::table('eventos_visita')->where('id_evento', $id)->where('id_bloque', G1::BLOQUE)->exists(),
            404, 'Ese evento no pertenece a Artesanías.');
    }
}
