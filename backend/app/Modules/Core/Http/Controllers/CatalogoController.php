<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Lecturas públicas del portal (index, buscador global, perfiles).
 * Todo sale de las vistas que respetan el consentimiento: v_emprendedores_publicos y v_catalogo_portal.
 */
class CatalogoController extends Controller
{
    /** GET /api/core/bloques — tarjetas del index. */
    public function bloques(): JsonResponse
    {
        $bloques = DB::table('bloques as b')
            ->where('b.activo', 1)
            ->orderBy('b.orden')
            ->get(['b.id_bloque', 'b.codigo', 'b.nombre_modulo', 'b.nombre_comercial', 'b.slug', 'b.descripcion',
                'b.color_hex', 'b.icono', 'b.imagen_portada'])
            ->map(function ($b) {
                $b->emprendedores = DB::table('v_emprendedores_publicos')->where('id_bloque', $b->id_bloque)->count();
                $b->productos = DB::table('v_catalogo_portal')->where('id_bloque', $b->id_bloque)->count();

                return $b;
            });

        return response()->json(['bloques' => $bloques]);
    }

    /** GET /api/core/catalogo?q=chalina&bloque=G4&page=1 — buscador global y destacados. */
    public function catalogo(Request $request): JsonResponse
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'bloque' => ['nullable', 'string', 'max:30'],
            'por_pagina' => ['nullable', 'integer', 'min:1', 'max:48'],
        ]);

        $q = trim((string) $request->query('q', ''));
        $bloque = $request->query('bloque');

        $items = DB::table('v_catalogo_portal')
            ->when($q !== '', fn ($query) => $query->where(fn ($w) => $w
                ->where('nombre', 'like', "%{$q}%")
                ->orWhere('descripcion', 'like', "%{$q}%")
                ->orWhere('nombre_emprendimiento', 'like', "%{$q}%")))
            ->when($bloque, fn ($query) => $query->where(fn ($w) => $w
                ->where('codigo_bloque', strtoupper($bloque))->orWhere('slug_bloque', $bloque)))
            ->orderByDesc('created_at')
            ->paginate((int) $request->query('por_pagina', 12));

        return response()->json($items);
    }

    /** GET /api/core/emprendedores?bloque=gastronomia */
    public function emprendedores(Request $request): JsonResponse
    {
        $bloque = $request->query('bloque');

        $lista = DB::table('v_emprendedores_publicos')
            ->when($bloque, fn ($q) => $q->where(fn ($w) => $w
                ->where('codigo_bloque', strtoupper($bloque))->orWhere('slug_bloque', $bloque)))
            ->orderBy('nombre_emprendimiento')
            ->get();

        return response()->json(['emprendedores' => $lista]);
    }

    /** GET /api/core/emprendedores/{slug} — perfil público con su catálogo. */
    public function emprendedor(string $slug): JsonResponse
    {
        $perfil = DB::table('v_emprendedores_publicos')->where('slug', $slug)->first();
        abort_unless($perfil, 404, 'Este emprendedor no está disponible.');

        return response()->json([
            'emprendedor' => $perfil,
            'galeria' => DB::table('emprendedor_galeria')->where('id_emprendedor', $perfil->id_emprendedor)
                ->orderBy('orden')->get(['url_imagen', 'texto_alternativo', 'es_portada']),
            'horarios' => DB::table('horarios_atencion')->where('id_emprendedor', $perfil->id_emprendedor)
                ->orderBy('dia_semana')->get(['dia_semana', 'hora_inicio', 'hora_fin', 'observacion']),
            'ubicaciones' => DB::table('ubicaciones')->where('id_emprendedor', $perfil->id_emprendedor)
                ->where('es_publica', 1)->get(['tipo', 'nombre_lugar', 'direccion_referencial', 'distrito', 'latitud', 'longitud']),
            'catalogo' => DB::table('v_catalogo_portal')->where('id_emprendedor', $perfil->id_emprendedor)
                ->orderByDesc('created_at')->get(),
        ]);
    }
}
