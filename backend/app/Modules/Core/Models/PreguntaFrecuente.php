<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;

/** id_bloque NULL = pregunta general del portal. */
class PreguntaFrecuente extends Model
{
    protected $table = 'preguntas_frecuentes';
    protected $primaryKey = 'id_pregunta';
    protected $fillable = ['id_bloque', 'pregunta', 'respuesta', 'orden', 'activo'];
    protected $casts = ['activo' => 'boolean'];
}
