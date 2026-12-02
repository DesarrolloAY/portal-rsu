<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Builder;

/**
 * Lectura/escritura de "categorias" (tabla compartida del núcleo) acotada al bloque 4.
 * No crea ni modifica la tabla: solo mapea las filas que le pertenecen a este módulo.
 */
class Categoria extends Model
{
    public const BLOQUE = 4;

    public $timestamps = false;

    protected $table = 'categorias';

    protected $primaryKey = 'id_categoria';

    protected $fillable = ['id_bloque', 'nombre', 'slug', 'descripcion', 'activo'];

    protected function casts(): array
    {
        return ['activo' => 'boolean'];
    }

    protected static function booted(): void
    {
        static::addGlobalScope('bloque4', fn (Builder $q) => $q->where('id_bloque', self::BLOQUE));
        static::creating(fn (self $m) => $m->id_bloque = self::BLOQUE);
    }
}
