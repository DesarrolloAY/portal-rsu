<?php

namespace App\Modules\G5_Recreacion\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

/** Fila de `tur_solicitud_detalle`: un ítem dentro de una solicitud. */
class SolicitudDetalle extends Model
{
    public $timestamps = false;

    protected $table = 'tur_solicitud_detalle';

    protected $primaryKey = 'id_detalle';

    protected $fillable = ['id_solicitud', 'id_catalogo', 'cantidad', 'precio_unitario_historico', 'observacion_item'];

    protected function casts(): array
    {
        return [
            'id_solicitud' => 'integer',
            'id_catalogo' => 'integer',
            'cantidad' => 'integer',
            'precio_unitario_historico' => 'float',
        ];
    }

    public function catalogo(): BelongsTo
    {
        return $this->belongsTo(Catalogo::class, 'id_catalogo', 'id_catalogo');
    }
}
