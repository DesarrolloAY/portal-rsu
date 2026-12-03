<?php

namespace App\Modules\G1_Artesanias\Http\Controllers\Admin;

use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Consentimiento;
use App\Modules\G1_Artesanias\Http\Controllers\G1Controller;
use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

/**
 * Panel del administrador G1: los artesanos del bloque (tabla común "emprendedores"),
 * su consentimiento de publicación y su galería de fotos.
 */
class ArtesanoAdminController extends G1Controller
{
    /** GET /api/g1/admin/resumen — números para la portada del panel. */
    public function resumen(): JsonResponse
    {
        $artesanos = DB::table('emprendedores')->where('id_bloque', G1::BLOQUE);
        $productos = DB::table('art_productos as p')
            ->join('emprendedores as e', 'e.id_emprendedor', '=', 'p.id_emprendedor')
            ->where('e.id_bloque', G1::BLOQUE);

        return response()->json([
            'artesanos_total' => (clone $artesanos)->count(),
            'artesanos_publicados' => (clone $artesanos)->where('estado', 'publicado')->count(),
            'artesanos_sin_consentimiento' => (clone $artesanos)->whereNotIn('id_emprendedor',
                DB::table('v_consentimiento_vigente')->where('publica_nombre', 1)->select('id_emprendedor'))->count(),
            'productos_total' => (clone $productos)->count(),
            'productos_publicados' => (clone $productos)->where('p.estado', 'publicado')->count(),
            'productos_borrador' => (clone $productos)->where('p.estado', 'borrador')->count(),
            'pedidos_nuevos' => DB::table('pedidos')->where('id_bloque', G1::BLOQUE)->where('estado', 'enviado_whatsapp')->count(),
            'eventos_proximos' => DB::table('eventos_visita')->where('id_bloque', G1::BLOQUE)
                ->where('fecha_inicio', '>=', now()->startOfDay())->count(),
        ]);
    }

    /** GET /api/g1/admin/artesanos */
    public function index(): JsonResponse
    {
        $lista = DB::table('emprendedores as e')
            ->leftJoin('v_consentimiento_vigente as c', 'c.id_emprendedor', '=', 'e.id_emprendedor')
            ->where('e.id_bloque', G1::BLOQUE)
            ->orderBy('e.codigo')
            ->get(['e.id_emprendedor', 'e.codigo', 'e.nombre_publico', 'e.nombre_emprendimiento', 'e.slug',
                'e.foto_perfil', 'e.telefono_whatsapp', 'e.estado', 'c.publica_nombre', 'c.publica_foto',
                'c.publica_whatsapp', 'c.fecha_otorgado'])
            ->map(function ($a) {
                $a->total_productos = DB::table('art_productos')->where('id_emprendedor', $a->id_emprendedor)->count();

                return $a;
            });

        return response()->json(['artesanos' => $lista]);
    }

    /** GET /api/g1/admin/artesanos/{id} */
    public function show(int $id): JsonResponse
    {
        $artesano = $this->artesano($id);

        return response()->json([
            'artesano' => $artesano,
            'consentimiento' => DB::table('v_consentimiento_vigente')->where('id_emprendedor', $id)->first(),
            'consentimientos' => Consentimiento::where('id_emprendedor', $id)->orderByDesc('fecha_otorgado')
                ->orderByDesc('id_consentimiento')
                ->get(['id_consentimiento', 'publica_nombre', 'publica_foto', 'publica_whatsapp', 'version_formato',
                    'fecha_otorgado', 'fecha_revocado', 'observacion']),
            'galeria' => DB::table('emprendedor_galeria')->where('id_emprendedor', $id)
                ->orderByDesc('es_portada')->orderBy('orden')->get(),
        ]);
    }

    /** PUT /api/g1/admin/artesanos/{id} — datos del perfil. */
    public function update(Request $request, int $id): JsonResponse
    {
        $actual = $this->artesano($id);

        $datos = $this->validar($request, [
            'nombre_publico' => ['required', 'string', 'max:120'],
            'nombre_emprendimiento' => ['required', 'string', 'max:150'],
            'descripcion' => ['nullable', 'string', 'max:2000'],
            'historia' => ['nullable', 'string', 'max:10000'],
            'telefono_whatsapp' => ['nullable', 'regex:/^9\d{8}$/'],
        ], [
            'nombre_publico' => 'el nombre del artesano',
            'nombre_emprendimiento' => 'el nombre del taller o emprendimiento',
            'descripcion' => 'la presentación corta',
            'historia' => 'la historia',
            'telefono_whatsapp' => 'el celular de WhatsApp (9 dígitos, empieza con 9)',
        ]);

        if ($datos['nombre_emprendimiento'] !== $actual->nombre_emprendimiento || str_starts_with($actual->slug, 'g1-e')) {
            $datos['slug'] = G1::slugUnico($datos['nombre_emprendimiento'], 'emprendedores', [], ['id_emprendedor', $id]);
        }

        DB::table('emprendedores')->where('id_emprendedor', $id)->update($datos + ['updated_at' => now()]);
        Auditoria::registrar($request, 'g1.artesano.editar', 'emprendedores', $id, [], G1::BLOQUE);

        return $this->show($id);
    }

    /** POST /api/g1/admin/artesanos/{id}/foto */
    public function foto(Request $request, int $id): JsonResponse
    {
        $actual = $this->artesano($id);
        $this->validar($request, ['foto' => ['required', ...G1::IMAGEN]], ['foto' => 'la foto']);

        $url = G1::guardarImagen($request->file('foto'), 'artesanos');
        DB::table('emprendedores')->where('id_emprendedor', $id)->update(['foto_perfil' => $url, 'updated_at' => now()]);
        G1::borrarImagen($actual->foto_perfil);

        return $this->show($id);
    }

    /** PUT /api/g1/admin/artesanos/{id}/estado — publicar, ocultar o suspender. */
    public function estado(Request $request, int $id): JsonResponse
    {
        $this->artesano($id);
        $datos = $this->validar($request, [
            'estado' => ['required', 'in:borrador,en_revision,publicado,despublicado,suspendido'],
        ], ['estado' => 'el estado']);

        try {
            DB::table('emprendedores')->where('id_emprendedor', $id)->update(['estado' => $datos['estado'], 'updated_at' => now()]);
        } catch (QueryException $e) {
            if (str_contains($e->getMessage(), 'RSU:')) {
                return response()->json(['message' => 'Para publicar a este artesano, primero registre su consentimiento firmado autorizando mostrar su nombre.'], 422);
            }
            throw $e;
        }

        Auditoria::registrar($request, 'g1.artesano.estado', 'emprendedores', $id, ['estado' => $datos['estado']], G1::BLOQUE);

        return $this->show($id);
    }

    /** POST /api/g1/admin/artesanos/{id}/consentimiento — registrar el formato firmado. */
    public function consentimiento(Request $request, int $id): JsonResponse
    {
        $this->artesano($id);
        $datos = $this->validar($request, [
            'publica_nombre' => ['required', 'boolean'],
            'publica_foto' => ['required', 'boolean'],
            'publica_whatsapp' => ['required', 'boolean'],
            'fecha_otorgado' => ['required', 'date', 'before_or_equal:today'],
            'observacion' => ['nullable', 'string', 'max:255'],
            'evidencia' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png,webp'],
        ], [
            'publica_nombre' => 'si autoriza su nombre',
            'publica_foto' => 'si autoriza su foto',
            'publica_whatsapp' => 'si autoriza su WhatsApp',
            'fecha_otorgado' => 'la fecha de firma',
            'observacion' => 'la observación',
            'evidencia' => 'el escaneo del formato',
        ]);

        // El escaneo firmado es privado: va al disco local, nunca a la carpeta pública.
        $evidencia = $request->hasFile('evidencia')
            ? $request->file('evidencia')->store('g1/consentimientos', 'local')
            : null;

        $nuevo = Consentimiento::create([
            'id_emprendedor' => $id,
            'publica_nombre' => $datos['publica_nombre'],
            'publica_foto' => $datos['publica_foto'],
            'publica_whatsapp' => $datos['publica_whatsapp'],
            'fecha_otorgado' => $datos['fecha_otorgado'],
            'observacion' => $datos['observacion'] ?? null,
            'evidencia_url' => $evidencia,
            'registrado_por' => $request->user()->id,
        ]);

        Auditoria::registrar($request, 'g1.consentimiento.registrar', 'consentimientos', $nuevo->id_consentimiento, [], G1::BLOQUE);

        return $this->show($id);
    }

    /** PUT /api/g1/admin/consentimientos/{id}/revocar */
    public function revocar(Request $request, int $id): JsonResponse
    {
        $c = Consentimiento::findOrFail($id);
        $this->artesano($c->id_emprendedor);

        $c->update(['fecha_revocado' => now()->toDateString()]);
        Auditoria::registrar($request, 'g1.consentimiento.revocar', 'consentimientos', $id, [], G1::BLOQUE);

        return $this->show($c->id_emprendedor);
    }

    /** POST /api/g1/admin/artesanos/{id}/galeria — varias fotos a la vez. */
    public function subirGaleria(Request $request, int $id): JsonResponse
    {
        $artesano = $this->artesano($id);
        $this->validar($request, [
            'fotos' => ['required', 'array', 'min:1', 'max:20'],
            'fotos.*' => G1::IMAGEN,
        ], ['fotos' => 'las fotos', 'fotos.*' => 'cada foto']);

        $actuales = DB::table('emprendedor_galeria')->where('id_emprendedor', $id)->count();
        if ($actuales + count($request->file('fotos')) > 30) {
            return response()->json(['message' => 'La galería admite hasta 30 fotos. Borre algunas antes de subir más.'], 422);
        }

        $orden = (int) DB::table('emprendedor_galeria')->where('id_emprendedor', $id)->max('orden');
        foreach ($request->file('fotos') as $foto) {
            DB::table('emprendedor_galeria')->insert([
                'id_emprendedor' => $id,
                'url_imagen' => G1::guardarImagen($foto, 'galeria'),
                'texto_alternativo' => 'Foto del taller de ' . $artesano->nombre_publico,
                'es_portada' => $actuales === 0 && $orden === 0 ? 1 : 0,
                'orden' => ++$orden,
            ]);
            $actuales++;
        }

        return $this->show($id);
    }

    /** PUT /api/g1/admin/galeria/{id}/portada */
    public function portada(int $id): JsonResponse
    {
        $foto = DB::table('emprendedor_galeria')->where('id_galeria', $id)->first();
        abort_unless($foto, 404, 'Esa foto no existe.');
        $this->artesano($foto->id_emprendedor);

        DB::table('emprendedor_galeria')->where('id_emprendedor', $foto->id_emprendedor)->update(['es_portada' => 0]);
        DB::table('emprendedor_galeria')->where('id_galeria', $id)->update(['es_portada' => 1]);

        return $this->show($foto->id_emprendedor);
    }

    /** DELETE /api/g1/admin/galeria/{id} */
    public function borrarGaleria(int $id): JsonResponse
    {
        $foto = DB::table('emprendedor_galeria')->where('id_galeria', $id)->first();
        abort_unless($foto, 404, 'Esa foto no existe.');
        $this->artesano($foto->id_emprendedor);

        DB::table('emprendedor_galeria')->where('id_galeria', $id)->delete();
        G1::borrarImagen($foto->url_imagen);

        return $this->show($foto->id_emprendedor);
    }

    /** Busca un artesano y verifica que sea del bloque 1. */
    private function artesano(int $id): object
    {
        $artesano = DB::table('emprendedores')->where('id_emprendedor', $id)->where('id_bloque', G1::BLOQUE)->first();
        abort_unless($artesano, 404, 'Ese artesano no pertenece a Artesanías.');

        return $artesano;
    }
}
