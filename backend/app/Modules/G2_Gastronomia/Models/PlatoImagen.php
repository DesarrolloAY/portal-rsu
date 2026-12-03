<?php

namespace App\Modules\G2_Gastronomia\Models;

use Illuminate\Database\Eloquent\Model;

class PlatoImagen extends Model
{
    protected $table = 'gas_plato_imagenes';
    protected $primaryKey = 'id_imagen';
    public $timestamps = false;
    protected $fillable = ['id_plato', 'url_imagen', 'texto_alternativo', 'es_principal', 'orden'];
    protected $casts = ['es_principal' => 'boolean', 'orden' => 'integer'];
}
