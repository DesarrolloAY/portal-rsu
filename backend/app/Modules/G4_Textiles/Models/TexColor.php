<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;

/** Catálogo de colores. Tabla tex_colores, compartida entre productos del módulo. */
class TexColor extends Model
{
    public $timestamps = false;

    protected $table = 'tex_colores';

    protected $primaryKey = 'id_color';

    protected $fillable = ['nombre', 'hex'];
}
