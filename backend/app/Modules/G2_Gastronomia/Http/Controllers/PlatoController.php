<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;
use App\Modules\Core\Models\Auditoria;
use App\Modules\G2_Gastronomia\Models\Categoria;
use App\Modules\G2_Gastronomia\Models\Ingrediente;
use App\Modules\G2_Gastronomia\Models\Plato;
use App\Modules\G2_Gastronomia\Models\PlatoImagen;
use App\Modules\G2_Gastronomia\Support\Bloque2;
use App\Modules\G2_Gastronomia\Support\Imagenes;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Catálogo de platos del Grupo 2.
 *  - Público: index (con filtros de categoría), show (con ingredientes y más platos), categorias.
 *  - Panel (module.access:2): CRUD de platos, fotos e ingredientes.
 */
class PlatoController extends ModuloCatalogoController
{
    protected string $tipo = Bloque2::TIPO;

    // ===================================================================== PÚBLICO

    /** GET /api/g2/catalogo?q=&categoria=slug&emprendedor=id&disponible=1 */
    public function index(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        $datos = DB::table('v_catalogo_portal as v')
            ->join('gas_platos as p', 'p.id_plato', '=', 'v.id_item')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('v.tipo_item', $this->tipo)
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x->where('v.nombre', 'like', "%{$q}%")
                ->orWhere('v.descripcion', 'like', "%{$q}%")
                ->orWhere('v.nombre_emprendimiento', 'like', "%{$q}%")))
            ->when($request->query('categoria'), fn ($w, $slug) => $w->where('c.slug', $slug))
            ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('v.id_emprendedor', (int) $id))
            ->when($request->boolean('disponible'), fn ($w) => $w->where('p.disponible_hoy', 1))
            ->orderByDesc('p.disponible_hoy')
            ->orderByDesc('v.created_at')
            ->select('v.*', 'p.porcion', 'p.disponible_hoy', 'p.anticipacion_horas',
                'c.nombre as categoria', 'c.slug as categoria_slug')
            ->paginate(min(48, max(1, (int) $request->query('por_pagina', 12))));

        return response()->json($datos);
    }

    /** GET /api/g2/catalogo/{id} */
    public function show(int $id): JsonResponse
    {
        $publico = DB::table('v_catalogo_portal')->where('tipo_item', $this->tipo)->where('id_item', $id)->first();
        abort_unless($publico, 404, 'Este plato no está disponible.');

        $plato = Plato::with(['categoria:id_categoria,nombre,slug', 'imagenes', 'ingredientes:ingredientes.id_ingrediente,nombre,es_alergeno'])
            ->findOrFail($id);

        $emprendedor = DB::table('v_emprendedores_publicos')->where('id_emprendedor', $publico->id_emprendedor)
            ->first(['id_emprendedor', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'foto_perfil', 'descripcion',
                'calificacion_promedio', 'total_comentarios']);

        $otros = DB::table('v_catalogo_portal')->where('tipo_item', $this->tipo)
            ->where('id_emprendedor', $publico->id_emprendedor)->where('id_item', '<>', $id)
            ->orderByDesc('created_at')->limit(4)->get();

        return response()->json([
            'item' => $plato->makeHidden(['created_at', 'updated_at']),
            'resumen' => $publico,
            'imagenes' => $plato->imagenes->map->only(['url_imagen', 'texto_alternativo'])->values(),
            'emprendedor' => $emprendedor,
            'otros' => $otros,
        ]);
    }

    /** GET /api/g2/categorias — categorías activas con cuántos platos públicos tienen. */
    public function categorias(): JsonResponse
    {
        $conteo = DB::table('v_catalogo_portal as v')->join('gas_platos as p', 'p.id_plato', '=', 'v.id_item')
            ->where('v.tipo_item', $this->tipo)->groupBy('p.id_categoria')
            ->pluck(DB::raw('COUNT(*) as n'), 'p.id_categoria');

        return response()->json(
            Categoria::where('activo', 1)->orderBy('nombre')->get(['id_categoria', 'nombre', 'slug', 'descripcion'])
                ->map(fn ($c) => $c->setAttribute('total', (int) ($conteo[$c->id_categoria] ?? 0)))
        );
    }

    // ===================================================================== PANEL

    /** GET /api/g2/admin/platos?estado=&emprendedor=&q= */
    public function adminPlatos(Request $request): JsonResponse
    {
        $q = trim((string) $request->query('q', ''));

        return response()->json(
            Plato::query()
                ->join('emprendedores as e', 'e.id_emprendedor', '=', 'gas_platos.id_emprendedor')
                ->leftJoin('categorias as c', 'c.id_categoria', '=', 'gas_platos.id_categoria')
                ->where('e.id_bloque', Bloque2::ID)
                ->when($request->query('estado'), fn ($w, $v) => $w->where('gas_platos.estado', $v))
                ->when($request->query('emprendedor'), fn ($w, $v) => $w->where('gas_platos.id_emprendedor', (int) $v))
                ->when($q !== '', fn ($w) => $w->where('gas_platos.nombre', 'like', "%{$q}%"))
                ->select('gas_platos.*', 'e.nombre_emprendimiento', 'e.codigo as codigo_emprendedor', 'e.estado as estado_emprendedor',
                    'c.nombre as categoria')
                ->selectSub(fn ($s) => $s->from('gas_plato_imagenes as i')->whereColumn('i.id_plato', 'gas_platos.id_plato')
                    ->orderByDesc('i.es_principal')->orderBy('i.orden')->limit(1)->select('i.url_imagen'), 'imagen')
                ->orderByDesc('gas_platos.updated_at')
                ->paginate(20)
        );
    }

    /** GET /api/g2/admin/platos/{id} */
    public function adminShow(int $id): JsonResponse
    {
        $plato = $this->platoDelBloque($id)->load(['imagenes', 'ingredientes:ingredientes.id_ingrediente,nombre,es_alergeno']);
        $plato->setAttribute('tiene_pedidos', DB::table('gas_pedido_detalles')->where('id_plato', $id)->exists());

        return response()->json($plato);
    }

    /** POST /api/g2/admin/platos */
    public function store(Request $request): JsonResponse
    {
        $datos = $this->validar($request);
        Bloque2::emprendedor($datos['id_emprendedor']);

        $plato = DB::transaction(function () use ($datos) {
            $plato = Plato::create([
                ...collect($datos)->except(['ingredientes', 'imagenes'])->all(),
                'slug' => Bloque2::slugPlato($datos['nombre'], $datos['id_emprendedor']),
                'estado' => $datos['estado'] ?? 'borrador',
            ]);
            $plato->ingredientes()->sync($datos['ingredientes'] ?? []);
            foreach ($datos['imagenes'] ?? [] as $i => $img) {
                $this->crearImagen($plato, $img['src'], $img['alt'] ?? $plato->nombre, $i === 0);
            }

            return $plato;
        });

        Auditoria::registrar($request, 'g2.plato.crear', 'gas_platos', $plato->id_plato, [], Bloque2::ID);

        return response()->json($plato->load(['imagenes', 'ingredientes']), 201);
    }

    /** PUT /api/g2/admin/platos/{id} */
    public function update(Request $request, int $id): JsonResponse
    {
        $plato = $this->platoDelBloque($id);
        $datos = $this->validar($request, true);
        if (isset($datos['id_emprendedor'])) {
            Bloque2::emprendedor($datos['id_emprendedor']);
        }

        DB::transaction(function () use ($plato, $datos) {
            $plato->fill(collect($datos)->except(['ingredientes', 'imagenes'])->all());
            if ($plato->isDirty(['nombre', 'id_emprendedor'])) {
                $plato->slug = Bloque2::slugPlato($plato->nombre, $plato->id_emprendedor, $plato->id_plato);
            }
            $plato->save();
            if (array_key_exists('ingredientes', $datos)) {
                $plato->ingredientes()->sync($datos['ingredientes'] ?? []);
            }
        });

        Auditoria::registrar($request, 'g2.plato.editar', 'gas_platos', $plato->id_plato, [], Bloque2::ID);

        return response()->json($plato->fresh(['imagenes', 'ingredientes']));
    }

    /** PATCH /api/g2/admin/platos/{id}/estado  { estado?, disponible_hoy? } */
    public function cambiarEstado(Request $request, int $id): JsonResponse
    {
        $plato = $this->platoDelBloque($id);
        $datos = $request->validate([
            'estado' => ['sometimes', Rule::in(Bloque2::ESTADOS_PLATO)],
            'disponible_hoy' => ['sometimes', 'boolean'],
        ]);

        if (($datos['estado'] ?? null) === 'publicado' && ! $plato->imagenes()->exists()) {
            return response()->json(['message' => 'Agrega al menos una foto antes de publicar el plato.',
                'errors' => ['estado' => ['Agrega al menos una foto antes de publicar el plato.']]], 422);
        }

        $plato->update($datos);
        Auditoria::registrar($request, 'g2.plato.estado', 'gas_platos', $plato->id_plato, $datos, Bloque2::ID);

        return response()->json($plato);
    }

    /** DELETE /api/g2/admin/platos/{id} — si ya tiene pedidos, no se borra (409): se oculta. */
    public function destroy(Request $request, int $id): JsonResponse
    {
        $plato = $this->platoDelBloque($id);

        if (DB::table('gas_pedido_detalles')->where('id_plato', $id)->exists()) {
            return response()->json([
                'message' => 'Este plato ya tiene pedidos y no se puede borrar. Puedes ocultarlo para que no aparezca en el catálogo.',
            ], 409);
        }

        $urls = $plato->imagenes()->pluck('url_imagen');
        $plato->delete();
        $urls->each(fn ($u) => Imagenes::borrar($u));
        Auditoria::registrar($request, 'g2.plato.borrar', 'gas_platos', $id, [], Bloque2::ID);

        return response()->json(['message' => 'Plato eliminado.']);
    }

    /** POST /api/g2/admin/platos/{id}/imagenes  { src: dataURL|https, alt?, principal? } */
    public function agregarImagen(Request $request, int $id): JsonResponse
    {
        $plato = $this->platoDelBloque($id);
        $datos = $request->validate([
            'src' => ['required', 'string', 'max:' . (int) (Imagenes::MAX_BYTES * 1.4)],
            'alt' => ['nullable', 'string', 'max:150'],
            'principal' => ['sometimes', 'boolean'],
        ]);

        if ($plato->imagenes()->count() >= 6) {
            return response()->json(['message' => 'Cada plato puede tener hasta 6 fotos.'], 422);
        }

        $img = $this->crearImagen($plato, $datos['src'], $datos['alt'] ?? $plato->nombre,
            ($datos['principal'] ?? false) || ! $plato->imagenes()->exists());

        return response()->json($img, 201);
    }

    /** PATCH /api/g2/admin/platos/{id}/imagenes/{img}/principal */
    public function imagenPrincipal(int $id, int $img): JsonResponse
    {
        $plato = $this->platoDelBloque($id);
        $imagen = PlatoImagen::where('id_plato', $plato->id_plato)->findOrFail($img);

        DB::transaction(function () use ($plato, $imagen) {
            PlatoImagen::where('id_plato', $plato->id_plato)->update(['es_principal' => 0]);
            $imagen->update(['es_principal' => 1]);
        });

        return response()->json($plato->imagenes()->get());
    }

    /** DELETE /api/g2/admin/platos/{id}/imagenes/{img} */
    public function borrarImagen(int $id, int $img): JsonResponse
    {
        $plato = $this->platoDelBloque($id);
        $imagen = PlatoImagen::where('id_plato', $plato->id_plato)->findOrFail($img);
        $eraPrincipal = $imagen->es_principal;
        $imagen->delete();
        Imagenes::borrar($imagen->url_imagen);

        if ($eraPrincipal) {
            PlatoImagen::where('id_plato', $plato->id_plato)->orderBy('orden')->first()?->update(['es_principal' => 1]);
        }
        // Un plato publicado sin fotos pasa a borrador.
        if (! $plato->imagenes()->exists() && $plato->estado === 'publicado') {
            $plato->update(['estado' => 'borrador']);
        }

        return response()->json($plato->imagenes()->get());
    }

    /** GET /api/g2/admin/ingredientes */
    public function ingredientes(): JsonResponse
    {
        return response()->json(Ingrediente::orderBy('nombre')->get());
    }

    /** POST /api/g2/admin/ingredientes  { nombre, es_alergeno? } — si ya existe, lo devuelve. */
    public function crearIngrediente(Request $request): JsonResponse
    {
        $datos = $request->validate([
            'nombre' => ['required', 'string', 'min:2', 'max:80'],
            'es_alergeno' => ['sometimes', 'boolean'],
        ]);
        $nombre = mb_convert_case(trim($datos['nombre']), MB_CASE_TITLE, 'UTF-8');

        $ing = Ingrediente::firstOrCreate(['nombre' => $nombre], ['es_alergeno' => $datos['es_alergeno'] ?? false]);

        return response()->json($ing, $ing->wasRecentlyCreated ? 201 : 200);
    }

    /** GET /api/g2/admin/categorias (incluye inactivas) */
    public function adminCategorias(): JsonResponse
    {
        return response()->json(Categoria::orderBy('nombre')->get());
    }

    // ===================================================================== AUXILIARES

    private function platoDelBloque(int $id): Plato
    {
        $plato = Plato::whereKey($id)
            ->whereIn('id_emprendedor', DB::table('emprendedores')->where('id_bloque', Bloque2::ID)->select('id_emprendedor'))
            ->first();
        abort_unless($plato, 404, 'Plato no encontrado en el bloque de Gastronomía.');

        return $plato;
    }

    private function validar(Request $request, bool $parcial = false): array
    {
        $req = $parcial ? 'sometimes' : 'required';

        return $request->validate([
            'id_emprendedor' => [$req, 'integer', Bloque2::reglaEmprendedor()],
            'id_categoria' => ['nullable', 'integer', Bloque2::reglaCategoria()],
            'nombre' => [$req, 'string', 'min:3', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:2000'],
            'porcion' => ['nullable', 'string', 'max:60'],
            'precio' => [$req, 'numeric', 'min:0', 'max:9999'],
            'disponible_hoy' => ['sometimes', 'boolean'],
            'anticipacion_horas' => ['sometimes', 'integer', 'min:0', 'max:720'],
            'estado' => ['sometimes', Rule::in(['borrador', 'oculto', 'agotado'])], // publicar: PATCH /estado
            'ingredientes' => ['sometimes', 'nullable', 'array', 'max:40'],
            'ingredientes.*' => ['integer', 'exists:ingredientes,id_ingrediente'],
            'imagenes' => ['sometimes', 'array', 'max:6'],
            'imagenes.*.src' => ['required', 'string'],
            'imagenes.*.alt' => ['nullable', 'string', 'max:150'],
        ], [
            'id_emprendedor.exists' => 'Elige una cocinera o cocinero del bloque de Gastronomía.',
            'id_categoria.exists' => 'La categoría no pertenece a Gastronomía.',
        ]);
    }

    private function crearImagen(Plato $plato, string $src, string $alt, bool $principal): PlatoImagen
    {
        $url = Imagenes::guardar($src, 'platos/' . $plato->id_plato, 'src');

        return DB::transaction(function () use ($plato, $url, $alt, $principal) {
            if ($principal) {
                PlatoImagen::where('id_plato', $plato->id_plato)->update(['es_principal' => 0]);
            }

            return PlatoImagen::create([
                'id_plato' => $plato->id_plato,
                'url_imagen' => $url,
                'texto_alternativo' => mb_substr($alt, 0, 150),
                'es_principal' => $principal,
                'orden' => (int) PlatoImagen::where('id_plato', $plato->id_plato)->max('orden') + 1,
            ]);
        });
    }
}
