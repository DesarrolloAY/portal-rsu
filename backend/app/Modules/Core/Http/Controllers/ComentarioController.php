<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Comentario;
use App\Modules\Core\Support\ModuloRegistry;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Validation\Rule;

/**
 * Comentarios y reseñas (1 a 5 estrellas) sobre un emprendedor o un producto de cualquier módulo.
 * tipo: emprendedor | art_producto | gas_plato | mun_producto | tex_producto | rec_experiencia | pn_producto
 */
class ComentarioController extends Controller
{
    /** GET /api/core/comentarios?tipo=art_producto&id=12 — público. */
    public function index(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'tipo' => ['required', Rule::in(ModuloRegistry::tiposComentables())],
            'id' => ['required', 'integer', 'min:1'],
        ]);

        $base = Comentario::query()
            ->where('tipo_objetivo', $datos['tipo'])
            ->where('id_objetivo', $datos['id'])
            ->where('estado', 'publicado');

        $resumen = (clone $base)->whereNotNull('calificacion')
            ->selectRaw('ROUND(AVG(calificacion), 1) AS promedio, COUNT(*) AS total')
            ->first();

        $comentarios = $base->with('autor:id,name')
            ->latest()
            ->paginate(10, ['id_comentario', 'user_id', 'calificacion', 'contenido', 'respuesta_vendedor', 'respondido_en', 'created_at'])
            ->through(fn (Comentario $c) => [
                'id' => $c->id_comentario,
                // Solo el primer nombre del autor, por privacidad.
                'autor' => strtok((string) $c->autor?->name, ' ') ?: 'Cliente',
                'calificacion' => $c->calificacion,
                'contenido' => $c->contenido,
                'respuesta_vendedor' => $c->respuesta_vendedor,
                'respondido_en' => $c->respondido_en,
                'fecha' => $c->created_at,
            ]);

        return response()->json([
            'resumen' => ['promedio' => $resumen?->promedio, 'total' => (int) ($resumen?->total ?? 0)],
            'comentarios' => $comentarios,
        ]);
    }

    /** POST /api/core/comentarios — requiere login (estilo Amazon). */
    public function store(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'tipo' => ['required', Rule::in(ModuloRegistry::tiposComentables())],
            'id' => ['required', 'integer', 'min:1'],
            'calificacion' => ['nullable', 'integer', 'between:1,5'],
            'contenido' => ['required', 'string', 'min:3', 'max:1000'],
        ]);

        // Solo se comenta lo que es público (respeta el consentimiento del emprendedor).
        $esPublico = $datos['tipo'] === 'emprendedor'
            ? DB::table('v_emprendedores_publicos')->where('id_emprendedor', $datos['id'])->exists()
            : DB::table('v_catalogo_portal')->where('tipo_item', $datos['tipo'])->where('id_item', $datos['id'])->exists();

        abort_unless($esPublico, 404, 'No encontramos ese emprendedor o producto.');

        // El trigger trg_comentarios_bi completa id_bloque y vuelve a validar el objetivo.
        $comentario = Comentario::create([
            'user_id' => $request->user()->id,
            'tipo_objetivo' => $datos['tipo'],
            'id_objetivo' => $datos['id'],
            'calificacion' => $datos['calificacion'] ?? null,
            'contenido' => strip_tags($datos['contenido']),
            'estado' => 'publicado',
        ]);

        Auditoria::registrar($request, 'comentario.crear', 'comentarios', $comentario->id_comentario);

        return response()->json(['comentario' => $comentario->fresh()], 201);
    }

    /** PATCH /api/core/comentarios/{comentario}/respuesta  { respuesta } — vendedor o moderador. */
    public function responder(Request $request, Comentario $comentario): JsonResponse
    {
        Gate::authorize('responder', $comentario);

        $datos = $request->validate(['respuesta' => ['required', 'string', 'min:2', 'max:1000']]);

        $comentario->update([
            'respuesta_vendedor' => strip_tags($datos['respuesta']),
            'respondido_por' => $request->user()->id,
            'respondido_en' => now(),
        ]);

        return response()->json(['comentario' => $comentario]);
    }

    /** PATCH /api/core/comentarios/{comentario}/estado  { estado } — superadmin o admin del bloque. */
    public function moderar(Request $request, Comentario $comentario): JsonResponse
    {
        Gate::authorize('moderar', $comentario);

        $datos = $request->validate(['estado' => ['required', Rule::in(['publicado', 'oculto', 'pendiente'])]]);
        $comentario->update(['estado' => $datos['estado']]);

        Auditoria::registrar($request, 'comentario.moderar', 'comentarios', $comentario->id_comentario,
            ['estado' => $datos['estado']], (int) $comentario->id_bloque);

        return response()->json(['comentario' => $comentario]);
    }

    /** GET /api/core/admin/bloques/{bloque}/comentarios — bandeja de moderación del bloque. */
    public function bandeja(Request $request): JsonResponse
    {
        $bloque = $request->attributes->get('bloque'); // lo deja EnsureModuleAccess

        return response()->json(
            Comentario::with('autor:id,name,username')
                ->where('id_bloque', $bloque->id_bloque)
                ->when($request->query('estado'), fn ($q, $estado) => $q->where('estado', $estado))
                ->latest()
                ->paginate(20)
        );
    }

    /** DELETE /api/core/comentarios/{comentario} — el autor o un moderador. */
    public function destroy(Request $request, Comentario $comentario): JsonResponse
    {
        Gate::authorize('delete', $comentario);
        $comentario->delete();

        return response()->json(['message' => 'Comentario eliminado.']);
    }
}
