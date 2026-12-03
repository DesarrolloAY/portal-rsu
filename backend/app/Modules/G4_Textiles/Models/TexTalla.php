<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;

/** Catálogo de tallas (XS..XL, Única). Tabla tex_tallas, compartida entre productos del módulo. */
class TexTalla extends Model
{
    public $timestamps = false;

    protected $table = 'tex_tallas';

    protected $primaryKey = 'id_talla';

    protected $fillable = ['codigo', 'orden'];
}
