<?php

namespace App\Modules\G5_Recreacion\Models;

use App\Modules\Core\Models\Emprendedor;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Fila de `tur_catalogo`: plato, espacio, hierba o artesanía de un emprendedor del bloque 5. */
class Catalogo extends Model
{
    /** Unidades máximas por pedido cuando el ítem no controla stock. */
    public const TOPE_SIN_STOCK = 40;

    public const TIPOS = ['plato_tipico', 'espacio_recreacional', 'hierba_medicinal', 'artesania'];

    /** Los platos y espacios se reservan en la quinta; las hierbas y artesanías se piden. */
    public const TIPOS_RESERVA = ['plato_tipico', 'espacio_recreacional'];

    protected $table = 'tur_catalogo';

    protected $primaryKey = 'id_catalogo';

    protected $fillable = [
        'id_emprendedor', 'tipo_item', 'titulo', 'descripcion', 'detalles_adicionales',
        'precio_referencial', 'unidad_medida', 'disponibilidad_dias', 'controla_stock',
        'stock_disponible', 'en_stock', 'anticipacion_minima_horas', 'cupo_maximo_personas',
    ];

    protected function casts(): array
    {
        return [
            'id_emprendedor' => 'integer',
            'precio_referencial' => 'float',
            'controla_stock' => 'boolean',
            'stock_disponible' => 'integer',
            'en_stock' => 'boolean',
            'anticipacion_minima_horas' => 'integer',
            'cupo_maximo_personas' => 'integer',
            'verificado_rsu' => 'boolean',
        ];
    }

    public function galerias(): HasMany
    {
        return $this->hasMany(Galeria::class, 'id_catalogo', 'id_catalogo')->orderBy('orden_visualizacion');
    }

    public function emprendedor(): BelongsTo
    {
        return $this->belongsTo(Emprendedor::class, 'id_emprendedor', 'id_emprendedor');
    }

    public function scopePublicado(Builder $query): void
    {
        $query->where('estado_publicacion', 'publicado');
    }

    /** Cuántas unidades se pueden pedir ahora mismo. */
    public function tope(): int
    {
        return $this->controla_stock ? (int) ($this->stock_disponible ?? 0) : self::TOPE_SIN_STOCK;
    }

    public function disponible(): bool
    {
        return (bool) $this->en_stock && $this->tope() > 0;
    }
}
