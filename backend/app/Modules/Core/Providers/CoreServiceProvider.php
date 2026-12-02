<?php

namespace App\Modules\Core\Providers;

use App\Models\User;
use App\Modules\Core\Models\Comentario;
use App\Modules\Core\Models\Pedido;
use App\Modules\Core\Policies\ComentarioPolicy;
use App\Modules\Core\Policies\PedidoPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class CoreServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        Gate::policy(Comentario::class, ComentarioPolicy::class);
        Gate::policy(Pedido::class, PedidoPolicy::class);

        // Gate genérico para controladores de los módulos: Gate::authorize('administrar-bloque', 3)
        Gate::define('administrar-bloque', fn (User $user, int $idBloque) => $user->canAdministerBloque($idBloque));

        // El superadmin pasa todas las comprobaciones de autorización.
        Gate::before(fn (User $user) => $user->isSuperadmin() ? true : null);
    }
}
