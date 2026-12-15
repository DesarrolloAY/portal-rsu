<?php

namespace App\Modules\G5_Recreacion\Support;

use App\Modules\Core\Models\Emprendedor;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

/**
 * Qué emprendedores del bloque 5 puede gestionar quien hace la petición.
 *  - Rutas /admin (superadmin o admin_g5, ya filtradas por module.access:5): todos los del bloque.
 *  - Rutas /panel (rol emprendedor): solo su propio emprendimiento.
 * Así un mismo controlador sirve a los dos paneles sin que nadie vea lo ajeno.
 */
final class Alcance
{
    public const BLOQUE = 5;

    private function __construct(public readonly Collection $ids, public readonly bool $esAdmin) {}

    public static function desde(Request $request): self
    {
        if ($request->routeIs('g5.admin.*')) {
            $ids = Emprendedor::where('id_bloque', self::BLOQUE)->pluck('id_emprendedor');

            return new self($ids, true);
        }

        $propio = $request->user()?->emprendedor;
        abort_unless($propio && (int) $propio->id_bloque === self::BLOQUE, 403,
            'Tu cuenta no está vinculada a un emprendimiento de Experiencias Vivas.');

        return new self(collect([(int) $propio->id_emprendedor]), false);
    }

    public function incluye(int $idEmprendedor): bool
    {
        return $this->ids->contains($idEmprendedor);
    }
}
