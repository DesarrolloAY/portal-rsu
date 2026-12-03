<?php

namespace App\Modules\G2_Gastronomia\Models;

use App\Modules\G2_Gastronomia\Support\Bloque2;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;

/** Categorías del bloque 2 (tabla común "categorias", siempre filtrada por id_bloque = 2). */
class Categoria extends Model
{
    protected $table = 'categorias';
    protected $primaryKey = 'id_categoria';
    public $timestamps = false;
    protected $fillable = ['nombre', 'slug', 'descripcion', 'activo'];
    protected $casts = ['activo' => 'boolean'];

    protected static function booted(): void
    {
        static::addGlobalScope('bloque2', fn (Builder $q) => $q->where('categorias.id_bloque', Bloque2::ID));
        static::creating(fn (Categoria $c) => $c->id_bloque = Bloque2::ID);
    }
}
