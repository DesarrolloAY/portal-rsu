<?php

namespace App\Modules\G2_Gastronomia\Models;

use Illuminate\Database\Eloquent\Model;

/** Catálogo común de ingredientes (compartido con G6). es_alergeno marca los alérgenos. */
class Ingrediente extends Model
{
    protected $table = 'ingredientes';
    protected $primaryKey = 'id_ingrediente';
    public $timestamps = false;
    protected $fillable = ['nombre', 'es_alergeno'];
    protected $casts = ['es_alergeno' => 'boolean'];
}
