<?php

namespace App\Modules\Core\Http\Middleware;

use App\Modules\Core\Models\Bloque;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * Restringe el acceso a las rutas de ADMINISTRACIÓN de un bloque.
 *
 *   - superadmin    → pasa a cualquier bloque.
 *   - admin_modulo  → pasa solo si el bloque está en su registro de usuario_bloque.
 *   - cualquier otro rol → 403.
 *
 * Uso:
 *   ->middleware('module.access:1')    bloque fijo (id, código "G1" o slug "artesanias")
 *   ->middleware('module.access')      toma el parámetro de ruta {bloque}
 *
 * El bloque resuelto queda disponible en $request->attributes->get('bloque').
 */
class EnsureModuleAccess
{
    public function handle(Request $request, Closure $next, ?string $bloque = null): Response
    {
        $user = $request->user();

        if (! $user) {
            return response()->json(['message' => 'Inicia sesión para continuar.'], 401);
        }

        if (! $user->activo) {
            return response()->json(['message' => 'Tu cuenta está desactivada.'], 403);
        }

        $valor = $bloque ?? $request->route('bloque');
        $modelo = $valor !== null ? Bloque::resolver($valor) : null;

        if (! $modelo) {
            return response()->json(['message' => 'Bloque no encontrado.'], 404);
        }

        if (! $user->canAdministerBloque($modelo->id_bloque)) {
            return response()->json([
                'message' => "No tienes permiso para administrar el bloque {$modelo->codigo}.",
            ], 403);
        }

        $request->attributes->set('bloque', $modelo);

        return $next($request);
    }
}
