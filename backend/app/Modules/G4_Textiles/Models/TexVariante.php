<?php

namespace App\Modules\G4_Textiles\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Variante talla/color de una prenda. Tabla tex_variantes (sin timestamps). */
class TexVariante extends Model
{
    public $timestamps = false;

    protected $table = 'tex_variantes';

    protected $primaryKey = 'id_variante';

    protected $fillable = ['id_producto', 'id_talla', 'id_color', 'sku', 'precio_adicional', 'stock', 'activo'];

    protected function casts(): array
    {
        return ['precio_adicional' => 'decimal:2', 'activo' => 'boolean'];
    }

    public function producto(): BelongsTo
    {
        return $this->belongsTo(TexProducto::class, 'id_producto', 'id_producto');
    }

    public function talla(): BelongsTo
    {
        return $this->belongsTo(TexTalla::class, 'id_talla', 'id_talla');
    }

    public function color(): BelongsTo
    {
        return $this->belongsTo(TexColor::class, 'id_color', 'id_color');
    }
}
