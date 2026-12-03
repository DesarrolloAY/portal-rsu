<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

/**
 * Lectura/escritura de "materiales" (tabla compartida del núcleo) acotada al bloque 4.
 * No crea ni modifica la tabla: solo mapea las filas que le pertenecen a este módulo.
 */
class Material extends Model
{
    public const BLOQUE = 4;

    public $timestamps = false;

    protected $table = 'materiales';

    protected $primaryKey = 'id_material';

    protected $fillable = ['id_bloque', 'nombre'];

    protected static function booted(): void
    {
        static::addGlobalScope('bloque4', fn (Builder $q) => $q->where('id_bloque', self::BLOQUE));
        static::creating(fn (self $m) => $m->id_bloque = self::BLOQUE);
    }
}
