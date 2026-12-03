<?php

namespace App\Modules\G1_Artesanias\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;
use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

/**
 * Parte pública del módulo G1 (sin login).
 * Todo lo que se muestra sale de las vistas del núcleo que respetan el consentimiento:
 * v_catalogo_portal y v_emprendedores_publicos.
 */
class ArtesaniaController extends ModuloCatalogoController
{
    protected string $tipo = 'art_producto';

    /** GET /api/g1/catalogo?q=&categoria=ceramica&emprendedor=3&orden=precio_asc */
    public function index(Request $request): JsonResponse
    {
        $request->validate([
            'q' => ['nullable', 'string', 'max:80'],
            'categoria' => ['nullable', 'string', 'max:90'],
            'emprendedor' => ['nullable', 'integer'],
            'orden' => ['nullable', 'in:recientes,precio_asc,precio_desc'],
        ]);

        $q = trim((string) $request->query('q', ''));
        $orden = $request->query('orden', 'recientes');

        $consulta = DB::table('v_catalogo_portal as v')
            ->join('art_productos as p', 'p.id_producto', '=', 'v.id_item')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('v.tipo_item', $this->tipo)
            ->when($q !== '', fn ($w) => $w->where(fn ($x) => $x
                ->where('v.nombre', 'like', "%{$q}%")
                ->orWhere('v.descripcion', 'like', "%{$q}%")
                ->orWhere('p.tecnica', 'like', "%{$q}%")
                ->orWhere('v.nombre_emprendimiento', 'like', "%{$q}%")))
            ->when($request->query('categoria'), fn ($w, $slug) => $w->where('c.slug', $slug))
            ->when($request->query('emprendedor'), fn ($w, $id) => $w->where('v.id_emprendedor', (int) $id))
            ->select('v.*', 'p.stock', 'p.hecho_a_pedido', 'p.tecnica', 'c.nombre as categoria', 'c.slug as categoria_slug');

        match ($orden) {
            'precio_asc' => $consulta->orderBy('v.precio'),
            'precio_desc' => $consulta->orderByDesc('v.precio'),
            default => $consulta->orderByDesc('v.created_at'),
        };

        return response()->json($consulta->paginate(12));
    }

    /** GET /api/g1/catalogo/{id} — detalle con historia, técnica, materiales y más piezas del artesano. */
    public function show(int $id): JsonResponse
    {
        $datos = parent::show($id)->getData(true);

        $producto = DB::table('art_productos as p')
            ->leftJoin('categorias as c', 'c.id_categoria', '=', 'p.id_categoria')
            ->where('p.id_producto', $id)
            ->first(['p.tecnica', 'p.historia_cultural', 'p.stock', 'p.hecho_a_pedido', 'c.nombre as categoria', 'c.slug as categoria_slug']);

        $datos['detalle'] = $producto;
        $datos['materiales'] = DB::table('art_producto_materiales as pm')
            ->join('materiales as m', 'm.id_material', '=', 'pm.id_material')
            ->where('pm.id_producto', $id)
            ->orderBy('m.nombre')
            ->pluck('m.nombre');
        $datos['mas_del_artesano'] = DB::table('v_catalogo_portal')
            ->where('tipo_item', $this->tipo)
            ->where('id_emprendedor', $datos['resumen']['id_emprendedor'])
            ->where('id_item', '!=', $id)
            ->orderByDesc('created_at')
            ->limit(4)
            ->get();

        return response()->json($datos);
    }

    /** GET /api/g1/categorias — categorías del bloque con cuántas piezas publicadas tiene cada una. */
    public function categorias(): JsonResponse
    {
        $categorias = DB::table('categorias as c')
            ->where('c.id_bloque', G1::BLOQUE)
            ->where('c.activo', 1)
            ->orderBy('c.nombre')
            ->get(['c.id_categoria', 'c.nombre', 'c.slug'])
            ->map(function ($c) {
                $c->total = DB::table('v_catalogo_portal as v')
                    ->join('art_productos as p', 'p.id_producto', '=', 'v.id_item')
                    ->where('v.tipo_item', $this->tipo)
                    ->where('p.id_categoria', $c->id_categoria)
                    ->count();

                return $c;
            });

        return response()->json([
            'categorias' => $categorias,
            'total' => DB::table('v_catalogo_portal')->where('tipo_item', $this->tipo)->count(),
        ]);
    }

    /** GET /api/g1/artesanos — artesanos públicos del bloque con su portada. */
    public function artesanos(): JsonResponse
    {
        $lista = DB::table('v_emprendedores_publicos')
            ->where('id_bloque', G1::BLOQUE)
            ->orderBy('nombre_publico')
            ->get()
            ->map(function ($a) {
                $a->portada = $this->portada($a->id_emprendedor);
                $a->total_productos = DB::table('v_catalogo_portal')->where('id_emprendedor', $a->id_emprendedor)->count();

                return $a;
            });

        return response()->json(['artesanos' => $lista]);
    }

    /** GET /api/g1/artesanos/{slug} — perfil público tipo red social. */
    public function artesano(string $slug): JsonResponse
    {
        $perfil = DB::table('v_emprendedores_publicos')
            ->where('id_bloque', G1::BLOQUE)
            ->where('slug', $slug)
            ->first();
        abort_unless($perfil, 404, 'Este artesano no está disponible.');

        $id = $perfil->id_emprendedor;
        $perfil->portada = $this->portada($id);

        return response()->json([
            'artesano' => $perfil,
            'galeria' => DB::table('emprendedor_galeria')->where('id_emprendedor', $id)
                ->orderByDesc('es_portada')->orderBy('orden')->get(['id_galeria', 'url_imagen', 'texto_alternativo']),
            'productos' => DB::table('v_catalogo_portal')->where('id_emprendedor', $id)
                ->orderByDesc('created_at')->get(),
            'eventos' => DB::table('eventos_visita')->where('id_emprendedor', $id)
                ->where(fn ($w) => $w->where('fecha_inicio', '>=', now()->startOfDay())
                    ->orWhere('fecha_fin', '>=', now()->startOfDay()))
                ->orderBy('fecha_inicio')->get(['id_evento', 'tipo', 'titulo', 'descripcion', 'fecha_inicio', 'fecha_fin', 'lugar']),
            'ubicaciones' => DB::table('ubicaciones')->where('id_emprendedor', $id)->where('es_publica', 1)
                ->get(['tipo', 'nombre_lugar', 'direccion_referencial', 'distrito']),
            'horarios' => DB::table('horarios_atencion')->where('id_emprendedor', $id)
                ->orderBy('dia_semana')->get(['dia_semana', 'hora_inicio', 'hora_fin', 'observacion']),
        ]);
    }

    /** GET /api/g1/imagenes/{ruta} — sirve las fotos del módulo (storage/app/public/g1/...). */
    public function imagen(string $ruta): BinaryFileResponse
    {
        $base = realpath(storage_path('app/public/g1'));
        $archivo = $base ? realpath($base . DIRECTORY_SEPARATOR . $ruta) : false;

        abort_unless($archivo && str_starts_with($archivo, $base) && is_file($archivo)
            && in_array(strtolower(pathinfo($archivo, PATHINFO_EXTENSION)), ['jpg', 'jpeg', 'png', 'webp'], true), 404);

        return response()->file($archivo, ['Cache-Control' => 'public, max-age=604800']);
    }

    private function portada(int $idEmprendedor): ?string
    {
        return DB::table('emprendedor_galeria')->where('id_emprendedor', $idEmprendedor)
            ->orderByDesc('es_portada')->orderBy('orden')->value('url_imagen');
    }
}
