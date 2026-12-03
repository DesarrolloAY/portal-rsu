<?php

namespace App\Modules\G6_Naturales\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Tabla pn_productos (prefijo G6). */
class Producto extends Model
{
    protected $table = 'pn_productos';
    protected $primaryKey = 'id_producto';

    protected $fillable = [
        'id_emprendedor', 'id_categoria', 'nombre', 'slug', 'descripcion', 'presentacion', 'usos_tradicionales',
        'advertencias', 'precio', 'stock', 'revision_estado', 'revisado_por', 'revisado_en', 'observacion_revision', 'estado',
    ];

    protected $casts = ['precio' => 'decimal:2', 'stock' => 'integer', 'revisado_en' => 'datetime'];

    /** Campos cuyo cambio exige volver a revisar el producto. */
    public const CAMPOS_REVISABLES = ['nombre', 'descripcion', 'presentacion', 'usos_tradicionales', 'advertencias', 'id_categoria'];

    public function imagenes(): HasMany
    {
        return $this->hasMany(ProductoImagen::class, 'id_producto', 'id_producto')->orderByDesc('es_principal')->orderBy('orden');
    }
}
