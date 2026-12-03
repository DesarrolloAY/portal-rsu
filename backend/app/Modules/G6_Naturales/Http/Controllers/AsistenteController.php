<?php

namespace App\Modules\G6_Naturales\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Bloque;
use Illuminate\Http\JsonResponse;

/**
 * Datos del asistente del módulo. Las preguntas frecuentes salen del núcleo (/api/core/faqs?bloque=6);
 * aquí solo se publica la lista de especialistas a los que se deriva una consulta compleja.
 * Se edita en Config/especialistas.json (whatsapp de 9 dígitos, sin +51). Si un especialista no tiene
 * número, se usa el WhatsApp de soporte del bloque (tabla bloques.whatsapp_soporte).
 */
class AsistenteController extends Controller
{
    /** GET /api/g6/especialistas — público. */
    public function especialistas(): JsonResponse
    {
        $lista = json_decode((string) file_get_contents(__DIR__.'/../../Config/especialistas.json'), true) ?: [];
        $respaldo = Bloque::find(6)?->whatsapp_soporte;

        $salida = array_map(function (array $e) use ($respaldo) {
            $tel = preg_match('/^9\d{8}$/', (string) ($e['whatsapp'] ?? '')) ? $e['whatsapp'] : $respaldo;

            return [
                'id' => $e['id'],
                'nombre' => $e['nombre'],
                'descripcion' => $e['descripcion'],
                'palabras' => $e['palabras'] ?? [],
                'whatsapp' => $tel ?: null,
            ];
        }, $lista);

        return response()->json(['especialistas' => $salida]);
    }
}
