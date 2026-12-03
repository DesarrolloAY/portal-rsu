<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Imagen de una prenda. Tabla tex_producto_imagenes (sin timestamps). */
class TexProductoImagen extends Model
{
    public $timestamps = false;

    protected $table = 'tex_producto_imagenes';

    protected $primaryKey = 'id_imagen';

    protected $fillable = ['id_producto', 'url_imagen', 'texto_alternativo', 'es_principal', 'orden'];

    protected function casts(): array
    {
        return ['es_principal' => 'boolean'];
    }

    public function producto(): BelongsTo
    {
        return $this->belongsTo(TexProducto::class, 'id_producto', 'id_producto');
    }
}
