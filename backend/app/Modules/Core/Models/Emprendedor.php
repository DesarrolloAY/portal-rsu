<?php

namespace App\Modules\Core\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Datos internos del emprendedor. Para mostrar datos al PÚBLICO use siempre la vista
 * v_emprendedores_publicos (respeta el consentimiento), nunca este modelo directamente.
 */
class Emprendedor extends Model
{
    protected $table = 'emprendedores';
    protected $primaryKey = 'id_emprendedor';
    protected $fillable = ['id_bloque', 'user_id', 'nombre_publico', 'nombre_emprendimiento', 'slug', 'descripcion',
        'historia', 'foto_perfil', 'telefono_whatsapp', 'estado'];

    public function bloque(): BelongsTo
    {
        return $this->belongsTo(Bloque::class, 'id_bloque', 'id_bloque');
    }

    public function usuario(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function consentimientos(): HasMany
    {
        return $this->hasMany(Consentimiento::class, 'id_emprendedor', 'id_emprendedor');
    }
}
