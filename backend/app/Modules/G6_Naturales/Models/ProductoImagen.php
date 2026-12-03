<?php

namespace App\Modules\G6_Naturales\Models;

use Illuminate\Database\Eloquent\Model;

/** Tabla pn_producto_imagenes (sin timestamps). */
class ProductoImagen extends Model
{
    protected $table = 'pn_producto_imagenes';
    protected $primaryKey = 'id_imagen';
    public $timestamps = false;
    protected $fillable = ['id_producto', 'url_imagen', 'texto_alternativo', 'es_principal', 'orden'];
    protected $casts = ['es_principal' => 'boolean'];
}
