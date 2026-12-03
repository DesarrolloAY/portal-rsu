<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Consentimiento;
use App\Modules\G2_Gastronomia\Support\Bloque2;
use App\Modules\G2_Gastronomia\Support\Imagenes;
use Illuminate\Database\QueryException;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

/**
 * Cocineras y cocineros del bloque 2.
 *  - Público: solo lo que expone v_emprendedores_publicos (respeta el consentimiento).
 *  - Panel: ficha, consentimiento (Ley N.° 29733), publicación, horarios y ubicaciones.
 * Nunca se guarda DNI, edad ni domicilio particular.
 */
class EmprendedorController extends Controller
{
    // ===================================================================== PÚBLICO

    /** GET /api/g2/cocineras */
    public function index(): JsonResponse
    {
        $platos = DB::table('v_catalogo_portal')->where('tipo_item', Bloque2::TIPO)
            ->groupBy('id_emprendedor')->pluck(DB::raw('COUNT(*) as n'), 'id_emprendedor');

        return response()->json(
            DB::table('v_emprendedores_publicos')->where('id_bloque', Bloque2::ID)->orderBy('nombre_emprendimiento')
                ->get(['id_emprendedor', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'descripcion', 'foto_perfil',
                    'calificacion_promedio', 'total_comentarios'])
                ->map(function ($e) use ($platos) {
                    $e->total_platos = (int) ($platos[$e->id_emprendedor] ?? 0);

                    return $e;
                })
        );
    }

    /** GET /api/g2/cocineras/{slug} — perfil, horarios, ubicaciones públicas, platos y menús vigentes. */
    public function show(string $slug): JsonResponse
    {
        $e = DB::table('v_emprendedores_publicos')->where('id_bloque', Bloque2::ID)->where('slug', $slug)->first();
        abort_unless($e, 404, 'Este emprendimiento no está publicado.');

        $platos = DB::table('v_catalogo_portal as v')->join('gas_platos as p', 'p.id_plato', '=', 'v.id_item')
            ->where('v.tipo_item', Bloque2::TIPO)->where('v.id_emprendedor', $e->id_emprendedor)
            ->orderByDesc('p.disponible_hoy')->orderBy('v.nombre')
            ->get(['v.*', 'p.porcion', 'p.disponible_hoy', 'p.anticipacion_horas']);

        $publicados = $platos->pluck('id_item');
        $menus = DB::table('gas_menus')->where('id_emprendedor', $e->id_emprendedor)->where('activo', 1)
            ->where(fn ($q) => $q->whereNull('fecha')->orWhere('fecha', '>=', now()->toDateString()))
            ->orderByRaw('fecha IS NULL, fecha')->get(['id_menu', 'nombre', 'fecha', 'precio']);
        $detalle = DB::table('gas_menu_platos as mp')->join('gas_platos as p', 'p.id_plato', '=', 'mp.id_plato')
            ->whereIn('mp.id_menu', $menus->pluck('id_menu'))
            ->orderByRaw("FIELD(mp.tiempo,'entrada','fondo','postre','bebida')")
            ->get(['mp.id_menu', 'mp.tiempo', 'p.id_plato', 'p.nombre'])->groupBy('id_menu');
        $menus->each(fn ($m) => $m->platos = ($detalle[$m->id_menu] ?? collect())->map(function ($p) use ($publicados) {
            $p->publicado = $publicados->contains($p->id_plato);

            return $p;
        })->values());

        return response()->json([
            'emprendedor' => $e,
            'horarios' => DB::table('horarios_atencion')->where('id_emprendedor', $e->id_emprendedor)
                ->orderBy('dia_semana')->orderBy('hora_inicio')->get(['dia_semana', 'hora_inicio', 'hora_fin', 'observacion']),
            'ubicaciones' => DB::table('ubicaciones')->where('id_emprendedor', $e->id_emprendedor)->where('es_publica', 1)
                ->get(['id_ubicacion', 'tipo', 'nombre_lugar', 'direccion_referencial', 'distrito', 'latitud', 'longitud']),
            'platos' => $platos,
            'menus' => $menus,
        ]);
    }

    // ===================================================================== PANEL

    /** GET /api/g2/admin/emprendedores */
    public function adminIndex(): JsonResponse
    {
        $vigentes = DB::table('v_consentimiento_vigente')->pluck('publica_nombre', 'id_emprendedor');
        $platos = DB::table('gas_platos')->groupBy('id_emprendedor')
            ->selectRaw("id_emprendedor, COUNT(*) as total, SUM(estado = 'publicado') as publicados")
            ->get()->keyBy('id_emprendedor');

        return response()->json(
            DB::table('emprendedores')->where('id_bloque', Bloque2::ID)->orderBy('codigo')
                ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'foto_perfil',
                    'telefono_whatsapp', 'estado', 'publicado_en', 'updated_at'])
                ->map(function ($e) use ($vigentes, $platos) {
                    $e->ficha_completa = Bloque2::fichaCompleta($e);
                    $e->consentimiento_vigente = $vigentes->has($e->id_emprendedor);
                    $e->autoriza_nombre = (bool) ($vigentes[$e->id_emprendedor] ?? false);
                    $e->total_platos = (int) ($platos[$e->id_emprendedor]->total ?? 0);
                    $e->platos_publicados = (int) ($platos[$e->id_emprendedor]->publicados ?? 0);

                    return $e;
                })
        );
    }

    /** GET /api/g2/admin/emprendedores/{id} */
    public function adminShow(int $id): JsonResponse
    {
        $e = Bloque2::emprendedor($id);
        $e->ficha_completa = Bloque2::fichaCompleta($e);

        return response()->json([
            'emprendedor' => $e,
            'consentimiento_vigente' => DB::table('v_consentimiento_vigente')->where('id_emprendedor', $id)->first(),
            'consentimientos' => Consentimiento::where('id_emprendedor', $id)->orderByDesc('fecha_otorgado')
                ->orderByDesc('id_consentimiento')->get()->makeHidden('evidencia_url'),
            'horarios' => DB::table('horarios_atencion')->where('id_emprendedor', $id)->orderBy('dia_semana')->orderBy('hora_inicio')->get(),
            'ubicaciones' => DB::table('ubicaciones')->where('id_emprendedor', $id)->orderBy('id_ubicacion')->get(),
        ]);
    }

    /** PUT /api/g2/admin/emprendedores/{id} — ficha pública (sin DNI, edad ni domicilio). */
    public function update(Request $request, int $id): JsonResponse
    {
        $e = Bloque2::emprendedor($id);
        $datos = $request->validate([
            'nombre_publico' => ['sometimes', 'string', 'min:3', 'max:120', 'not_regex:/^Por confirmar/i'],
            'nombre_emprendimiento' => ['sometimes', 'string', 'min:3', 'max:150', 'not_regex:/^Emprendimiento G2-/i'],
            'descripcion' => ['nullable', 'string', 'max:600'],
            'historia' => ['nullable', 'string', 'max:3000'],
            'telefono_whatsapp' => ['nullable', 'regex:/^9\d{8}$/'],
            'foto' => ['nullable', 'string'],          // data URL o https://
            'quitar_foto' => ['sometimes', 'boolean'],
        ], [
            'telefono_whatsapp.regex' => 'El WhatsApp debe tener 9 dígitos y empezar con 9 (sin +51).',
            'nombre_publico.not_regex' => 'Escribe el nombre real autorizado (no "Por confirmar").',
            'nombre_emprendimiento.not_regex' => 'Escribe el nombre real del emprendimiento.',
        ]);

        $cambios = collect($datos)->except(['foto', 'quitar_foto'])->all();
        if (isset($cambios['nombre_emprendimiento']) && $cambios['nombre_emprendimiento'] !== $e->nombre_emprendimiento) {
            $cambios['slug'] = Bloque2::slugEmprendedor($cambios['nombre_emprendimiento'], $id);
        }
        if (! empty($datos['foto'])) {
            $cambios['foto_perfil'] = Imagenes::guardar($datos['foto'], 'emprendedores/' . $id, 'foto');
        } elseif ($request->boolean('quitar_foto')) {
            $cambios['foto_perfil'] = null;
        }

        if ($cambios) {
            DB::table('emprendedores')->where('id_emprendedor', $id)->update($cambios);
        }
        if (array_key_exists('foto_perfil', $cambios) && $e->foto_perfil !== $cambios['foto_perfil']) {
            Imagenes::borrar($e->foto_perfil);
        }
        Auditoria::registrar($request, 'g2.emprendedor.editar', 'emprendedores', $id, array_keys($cambios), Bloque2::ID);

        return $this->adminShow($id);
    }

    /** POST /api/g2/admin/emprendedores/{id}/consentimientos */
    public function registrarConsentimiento(Request $request, int $id): JsonResponse
    {
        Bloque2::emprendedor($id);
        $datos = $request->validate([
            'publica_nombre' => ['required', 'boolean'],
            'publica_foto' => ['required', 'boolean'],
            'publica_whatsapp' => ['required', 'boolean'],
            'fecha_otorgado' => ['required', 'date', 'before_or_equal:today'],
            'version_formato' => ['nullable', 'string', 'max:20'],
            'observacion' => ['nullable', 'string', 'max:255'],
        ], ['fecha_otorgado.before_or_equal' => 'La fecha de firma no puede ser futura.']);

        $c = Consentimiento::create([
            ...$datos,
            'id_emprendedor' => $id,
            'version_formato' => $datos['version_formato'] ?? 'RSU-2026-v1',
            'registrado_por' => $request->user()->id,
        ]);
        Auditoria::registrar($request, 'g2.consentimiento.registrar', 'consentimientos', $c->id_consentimiento, [], Bloque2::ID);

        return $this->adminShow($id);
    }

    /** PATCH /api/g2/admin/consentimientos/{id}/revocar — el trigger despublica al emprendedor. */
    public function revocarConsentimiento(Request $request, int $id): JsonResponse
    {
        $c = Consentimiento::findOrFail($id);
        Bloque2::emprendedor($c->id_emprendedor);
        abort_if((bool) $c->fecha_revocado, 422, 'Este consentimiento ya estaba revocado.');

        $hoy = now()->toDateString();
        $c->update(['fecha_revocado' => max($hoy, $c->fecha_otorgado->toDateString())]);
        Auditoria::registrar($request, 'g2.consentimiento.revocar', 'consentimientos', $id, [], Bloque2::ID);

        return $this->adminShow($c->id_emprendedor);
    }

    /** PATCH /api/g2/admin/emprendedores/{id}/publicar */
    public function publicar(Request $request, int $id): JsonResponse
    {
        $e = Bloque2::emprendedor($id);

        if (! Bloque2::fichaCompleta($e)) {
            return $this->error422('estado', 'Completa la ficha (nombre autorizado y nombre del emprendimiento) antes de publicar.');
        }

        try {
            DB::table('emprendedores')->where('id_emprendedor', $id)->update(['estado' => 'publicado']);
        } catch (QueryException $ex) {
            // trg_emprendedores_bu: sin consentimiento vigente con publica_nombre = 1.
            if (str_contains($ex->getMessage(), 'RSU:')) {
                return $this->error422('estado', 'Registra primero el consentimiento firmado que autoriza publicar el nombre.');
            }
            throw $ex;
        }
        Auditoria::registrar($request, 'g2.emprendedor.publicar', 'emprendedores', $id, [], Bloque2::ID);

        return $this->adminShow($id);
    }

    /** PATCH /api/g2/admin/emprendedores/{id}/despublicar */
    public function despublicar(Request $request, int $id): JsonResponse
    {
        Bloque2::emprendedor($id);
        DB::table('emprendedores')->where('id_emprendedor', $id)->where('estado', 'publicado')->update(['estado' => 'despublicado']);
        Auditoria::registrar($request, 'g2.emprendedor.despublicar', 'emprendedores', $id, [], Bloque2::ID);

        return $this->adminShow($id);
    }

    /** PUT /api/g2/admin/emprendedores/{id}/horarios  { horarios: [{dia_semana, hora_inicio, hora_fin, observacion?}] } */
    public function horarios(Request $request, int $id): JsonResponse
    {
        Bloque2::emprendedor($id);
        $datos = $request->validate([
            'horarios' => ['present', 'array', 'max:21'],
            'horarios.*.dia_semana' => ['required', 'integer', 'between:1,7'],
            'horarios.*.hora_inicio' => ['required', 'date_format:H:i'],
            'horarios.*.hora_fin' => ['required', 'date_format:H:i'],
            'horarios.*.observacion' => ['nullable', 'string', 'max:150'],
        ]);

        foreach ($datos['horarios'] as $i => $h) {
            if ($h['hora_fin'] <= $h['hora_inicio']) {
                return $this->error422("horarios.$i.hora_fin", 'La hora de cierre debe ser después de la de apertura.');
            }
        }

        $filas = collect($datos['horarios'])->unique(fn ($h) => $h['dia_semana'] . '-' . $h['hora_inicio'])
            ->map(fn ($h) => ['id_emprendedor' => $id, 'dia_semana' => $h['dia_semana'], 'hora_inicio' => $h['hora_inicio'],
                'hora_fin' => $h['hora_fin'], 'observacion' => $h['observacion'] ?? null])->values()->all();

        DB::transaction(function () use ($id, $filas) {
            DB::table('horarios_atencion')->where('id_emprendedor', $id)->delete();
            if ($filas) {
                DB::table('horarios_atencion')->insert($filas);
            }
        });

        return $this->adminShow($id);
    }

    /** POST /api/g2/admin/emprendedores/{id}/ubicaciones */
    public function crearUbicacion(Request $request, int $id): JsonResponse
    {
        Bloque2::emprendedor($id);
        DB::table('ubicaciones')->insert([...$this->validarUbicacion($request), 'id_emprendedor' => $id]);

        return $this->adminShow($id);
    }

    /** PUT /api/g2/admin/ubicaciones/{id} */
    public function actualizarUbicacion(Request $request, int $id): JsonResponse
    {
        $u = DB::table('ubicaciones')->where('id_ubicacion', $id)->first();
        abort_unless($u, 404, 'Ubicación no encontrada.');
        Bloque2::emprendedor($u->id_emprendedor);
        DB::table('ubicaciones')->where('id_ubicacion', $id)->update($this->validarUbicacion($request));

        return $this->adminShow($u->id_emprendedor);
    }

    /** DELETE /api/g2/admin/ubicaciones/{id} */
    public function borrarUbicacion(int $id): JsonResponse
    {
        $u = DB::table('ubicaciones')->where('id_ubicacion', $id)->first();
        abort_unless($u, 404, 'Ubicación no encontrada.');
        Bloque2::emprendedor($u->id_emprendedor);
        DB::table('ubicaciones')->where('id_ubicacion', $id)->delete();

        return $this->adminShow($u->id_emprendedor);
    }

    private function validarUbicacion(Request $request): array
    {
        return $request->validate([
            'tipo' => ['required', Rule::in(Bloque2::TIPOS_UBICACION)],
            'nombre_lugar' => ['required', 'string', 'min:3', 'max:120'],
            'direccion_referencial' => ['nullable', 'string', 'max:255'],
            'distrito' => ['nullable', 'string', 'max:60'],
            'latitud' => ['nullable', 'numeric', 'between:-90,90'],
            'longitud' => ['nullable', 'numeric', 'between:-180,180'],
            'es_publica' => ['sometimes', 'boolean'],
        ], [
            'tipo.in' => 'Solo se registran puntos de venta, ferias, talleres o puntos de encuentro (nunca el domicilio).',
        ]);
    }

    private function error422(string $campo, string $mensaje): JsonResponse
    {
        return response()->json(['message' => $mensaje, 'errors' => [$campo => [$mensaje]]], 422);
    }
}
