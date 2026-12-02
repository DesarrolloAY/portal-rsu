<?php

namespace App\Modules\Core\Policies;

use App\Models\User;
use App\Modules\Core\Models\Pedido;

class PedidoPolicy
{
    public function view(User $user, Pedido $pedido): bool
    {
        return (int) $pedido->user_id === (int) $user->id || $this->actualizarEstado($user, $pedido);
    }

    /** Cambiar estado: superadmin, admin_modulo del bloque o el emprendedor que recibió el pedido. */
    public function actualizarEstado(User $user, Pedido $pedido): bool
    {
        if ($user->canAdministerBloque((int) $pedido->id_bloque)) {
            return true;
        }

        return $user->hasRole('emprendedor')
            && (int) $user->emprendedor?->id_emprendedor === (int) $pedido->id_emprendedor;
    }
}
