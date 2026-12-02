<?php

namespace App\Models;

use App\Modules\Core\Models\Bloque;
use App\Modules\Core\Models\Emprendedor;
use App\Modules\Core\Models\Rol;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Sanctum\HasApiTokens;

/**
 * Usuario único del portal (tabla "users" del script maestro v03).
 * Inicia sesión con email O username.
 */
class User extends Authenticatable
{
    use HasApiTokens, Notifiable;

    protected $table = 'users';

    protected $fillable = ['id_rol', 'name', 'username', 'email', 'telefono', 'password', 'activo', 'ultimo_acceso'];

    protected $hidden = ['password', 'remember_token'];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'ultimo_acceso' => 'datetime',
            'activo' => 'boolean',
            'password' => 'hashed',
        ];
    }

    public function rol(): BelongsTo
    {
        return $this->belongsTo(Rol::class, 'id_rol', 'id_rol');
    }

    /** Bloques que administra (solo admin_modulo). Tabla pivote usuario_bloque. */
    public function bloques(): BelongsToMany
    {
        return $this->belongsToMany(Bloque::class, 'usuario_bloque', 'user_id', 'id_bloque');
    }

    /** Perfil de emprendedor vinculado a la cuenta (solo rol emprendedor). */
    public function emprendedor(): HasOne
    {
        return $this->hasOne(Emprendedor::class, 'user_id', 'id');
    }

    public function rolCodigo(): ?string
    {
        return $this->rol?->codigo;
    }

    public function hasRole(string ...$codigos): bool
    {
        return in_array($this->rolCodigo(), $codigos, true);
    }

    public function isSuperadmin(): bool
    {
        return $this->hasRole('superadmin');
    }

    /**
     * ¿Puede administrar el bloque indicado?
     * superadmin: todos · admin_modulo: solo los de usuario_bloque · resto: ninguno.
     */
    public function canAdministerBloque(int $idBloque): bool
    {
        if ($this->isSuperadmin()) {
            return true;
        }

        if (! $this->hasRole('admin_modulo')) {
            return false;
        }

        return $this->bloques()->where('bloques.id_bloque', $idBloque)->exists();
    }
}
