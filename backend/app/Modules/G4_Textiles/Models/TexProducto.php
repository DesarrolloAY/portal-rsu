<?php

namespace App\Modules\G4_Textiles\Models;

use App\Modules\Core\Models\Emprendedor;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

/**
 * Prenda/pieza del módulo G4 (Textiles y Cuero). Tabla tex_productos.
 * Exclusivo del Grupo 4: no lo use ni lo edite otro módulo.
 */
class TexProducto extends Model
{
    public const ESTADOS = ['borrador', 'publicado', 'agotado', 'oculto'];

    protected $table = 'tex_productos';

    protected $primaryKey = 'id_producto';

    protected $fillable = [
        'id_emprendedor', 'id_categoria', 'nombre', 'slug', 'descripcion',
        'fibra', 'cuidados', 'precio_base', 'estado',
    ];

    protected function casts(): array
    {
        return ['precio_base' => 'decimal:2'];
    }

    public function emprendedor(): BelongsTo
    {
        return $this->belongsTo(Emprendedor::class, 'id_emprendedor', 'id_emprendedor');
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'id_categoria', 'id_categoria');
    }

    public function variantes(): HasMany
    {
        return $this->hasMany(TexVariante::class, 'id_producto', 'id_producto');
    }

    public function imagenes(): HasMany
    {
        return $this->hasMany(TexProductoImagen::class, 'id_producto', 'id_producto')
            ->orderByDesc('es_principal')->orderBy('orden');
    }

    public function materiales(): BelongsToMany
    {
        return $this->belongsToMany(
            Material::class,
            'tex_producto_materiales',
            'id_producto',
            'id_material',
        );
    }
}
