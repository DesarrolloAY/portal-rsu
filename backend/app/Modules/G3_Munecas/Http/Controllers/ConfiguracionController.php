<?php

namespace App\Modules\G3_Munecas\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Bloque;
use App\Modules\Core\Models\PreguntaFrecuente;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ConfiguracionController extends Controller
{
    private const CAMPOS_PUBLICOS = [
        'nombre_comercial',
        'descripcion',
        'color_hex',
        'icono',
        'imagen_portada',
        'whatsapp_soporte',
    ];

    public function show(): JsonResponse
    {
        $bloque = Bloque::resolver('G3');
        abort_unless($bloque, 404, 'El módulo G3 no está configurado.');

        return response()->json([
            'configuracion' => $bloque->only(self::CAMPOS_PUBLICOS),
        ]);
    }

    public function faqs(): JsonResponse
    {
        return response()->json([
            'faqs' => PreguntaFrecuente::query()
                ->where('id_bloque', 3)
                ->orderBy('orden')
                ->orderBy('id_pregunta')
                ->get(['id_pregunta', 'pregunta', 'respuesta', 'orden', 'activo']),
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        /** @var Bloque $bloque */
        $bloque = $request->attributes->get('bloque');
        $datos = $request->validate([
            'nombre_comercial' => ['sometimes', 'required', 'string', 'max:120'],
            'descripcion' => ['sometimes', 'nullable', 'string', 'max:400'],
            'color_hex' => ['sometimes', 'required', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'icono' => ['sometimes', 'nullable', 'string', 'max:40'],
            'imagen_portada' => ['sometimes', 'nullable', 'string', 'max:255'],
            'whatsapp_soporte' => ['sometimes', 'nullable', 'regex:/^9[0-9]{8}$/'],
        ]);

        $antes = $bloque->only(array_keys($datos));
        $bloque->update($datos);

        Auditoria::registrar(
            $request,
            'g3.configuracion.actualizar',
            'bloques',
            $bloque->id_bloque,
            ['antes' => $antes, 'despues' => $bloque->only(array_keys($datos))],
            $bloque->id_bloque,
        );

        return response()->json([
            'configuracion' => $bloque->only(self::CAMPOS_PUBLICOS),
        ]);
    }
}
