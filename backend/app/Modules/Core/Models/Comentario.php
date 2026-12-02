<?php

namespace App\Modules\Core\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** id_bloque lo completa el trigger trg_comentarios_bi según el objetivo comentado. */
class Comentario extends Model
{
    protected $table = 'comentarios';
    protected $primaryKey = 'id_comentario';
    protected $fillable = ['user_id', 'tipo_objetivo', 'id_objetivo', 'calificacion', 'contenido', 'estado',
        'respuesta_vendedor', 'respondido_por', 'respondido_en'];
    protected $casts = ['respondido_en' => 'datetime', 'calificacion' => 'integer'];

    public function autor(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    /** Id del emprendedor dueño del objetivo comentado (perfil o producto). */
    public function idEmprendedorObjetivo(): ?int
    {
        if ($this->tipo_objetivo === 'emprendedor') {
            return (int) $this->id_objetivo;
        }

        $cfg = \App\Modules\Core\Support\ModuloRegistry::get($this->tipo_objetivo);
        $id = \Illuminate\Support\Facades\DB::table($cfg['tabla'])
            ->where($cfg['pk'], $this->id_objetivo)
            ->value('id_emprendedor');

        return $id !== null ? (int) $id : null;
    }
}
