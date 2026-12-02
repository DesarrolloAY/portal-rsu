<?php

namespace App\Modules\Core\Policies;

use App\Models\User;
use App\Modules\Core\Models\Comentario;

class ComentarioPolicy
{
    /** Ocultar / volver a publicar: superadmin o admin_modulo del bloque del comentario. */
    public function moderar(User $user, Comentario $comentario): bool
    {
        return $user->canAdministerBloque((int) $comentario->id_bloque);
    }

    /** Responder: quien modera el bloque o el emprendedor dueño del perfil/producto comentado. */
    public function responder(User $user, Comentario $comentario): bool
    {
        if ($this->moderar($user, $comentario)) {
            return true;
        }

        if (! $user->hasRole('emprendedor') || ! $user->emprendedor) {
            return false;
        }

        return $comentario->idEmprendedorObjetivo() === (int) $user->emprendedor->id_emprendedor;
    }

    /** El autor puede borrar su propio comentario. */
    public function delete(User $user, Comentario $comentario): bool
    {
        return (int) $comentario->user_id === (int) $user->id || $this->moderar($user, $comentario);
    }
}
