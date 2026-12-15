<?php

namespace App\Modules\G5_Recreacion\Models;

use Illuminate\Database\Eloquent\Model;

/** Fila de `tur_galeria`: fotos de un ítem del catálogo. */
class Galeria extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'tur_galeria';

    protected $primaryKey = 'id_galeria';

    protected $fillable = ['id_catalogo', 'url_imagen', 'es_portada', 'texto_alternativo', 'orden_visualizacion'];

    protected $hidden = ['created_at'];

    protected function casts(): array
    {
        return ['id_catalogo' => 'integer', 'es_portada' => 'boolean', 'orden_visualizacion' => 'integer'];
    }
}
