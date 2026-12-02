<?php

namespace App\Modules\Core\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Bloque;
use App\Modules\Core\Models\PreguntaFrecuente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

/** Preguntas frecuentes del widget flotante: generales (id_bloque NULL) + las del bloque. */
class FaqController extends Controller
{
    /** GET /api/core/faqs?bloque=artesanias  (acepta id, código G1 o slug) — público. */
    public function index(Request $request): JsonResponse
    {
        $bloque = $request->filled('bloque') ? Bloque::resolver($request->query('bloque')) : null;

        $faqs = PreguntaFrecuente::query()
            ->where('activo', true)
            ->where(fn ($q) => $q->whereNull('id_bloque')
                ->when($bloque, fn ($q) => $q->orWhere('id_bloque', $bloque->id_bloque)))
            ->orderByRaw('id_bloque IS NULL') // primero las del módulo, luego las generales
            ->orderBy('orden')
            ->get(['id_pregunta', 'id_bloque', 'pregunta', 'respuesta']);

        return response()->json([
            'bloque' => $bloque?->only(['id_bloque', 'codigo', 'nombre_comercial', 'whatsapp_soporte']),
            'faqs' => $faqs,
        ]);
    }

    /** POST /api/core/admin/bloques/{bloque}/faqs — superadmin o admin del bloque. */
    public function store(Request $request): JsonResponse
    {
        $bloque = $request->attributes->get('bloque');
        $datos = $this->validar($request, $bloque->id_bloque);

        $faq = PreguntaFrecuente::create($datos + ['id_bloque' => $bloque->id_bloque]);
        Auditoria::registrar($request, 'faq.crear', 'preguntas_frecuentes', $faq->id_pregunta, [], $bloque->id_bloque);

        return response()->json(['faq' => $faq], 201);
    }

    /** PUT /api/core/admin/bloques/{bloque}/faqs/{faq} */
    public function update(Request $request, string $bloque, PreguntaFrecuente $faq): JsonResponse
    {
        $modelo = $request->attributes->get('bloque');
        abort_unless((int) $faq->id_bloque === $modelo->id_bloque, 404);

        $faq->update($this->validar($request, $modelo->id_bloque, $faq->id_pregunta));

        return response()->json(['faq' => $faq]);
    }

    /** DELETE /api/core/admin/bloques/{bloque}/faqs/{faq} */
    public function destroy(Request $request, string $bloque, PreguntaFrecuente $faq): JsonResponse
    {
        $modelo = $request->attributes->get('bloque');
        abort_unless((int) $faq->id_bloque === $modelo->id_bloque, 404);

        $faq->delete();
        Auditoria::registrar($request, 'faq.eliminar', 'preguntas_frecuentes', $faq->id_pregunta, [], $modelo->id_bloque);

        return response()->json(['message' => 'Pregunta eliminada.']);
    }

    private function validar(Request $request, int $idBloque, ?int $ignorar = null): array
    {
        return $request->validate([
            'pregunta' => ['required', 'string', 'max:255',
                Rule::unique('preguntas_frecuentes', 'pregunta')->where('id_bloque', $idBloque)->ignore($ignorar, 'id_pregunta')],
            'respuesta' => ['required', 'string', 'max:2000'],
            'orden' => ['nullable', 'integer', 'min:0', 'max:999'],
            'activo' => ['nullable', 'boolean'],
        ]);
    }
}
