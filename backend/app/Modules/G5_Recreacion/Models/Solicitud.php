<?php

namespace App\Modules\G5_Recreacion\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Fila de `tur_solicitud`: reserva en la quinta o pedido de productos. */
class Solicitud extends Model
{
    protected $table = 'tur_solicitud';

    protected $primaryKey = 'id_solicitud';

    protected $fillable = [
        'id_emprendedor', 'tipo_operacion', 'cliente_nombre', 'cliente_telefono', 'cliente_email',
        'fecha_reserva', 'hora_llegada', 'cantidad_personas', 'notas_especiales',
        'monto_total_estimado', 'canal_notificacion', 'estado_solicitud',
    ];

    /** Cambios de estado permitidos. */
    public const TRANSICIONES = [
        'pendiente' => ['confirmada', 'rechazada', 'cancelada'],
        'confirmada' => ['completada', 'cancelada'],
    ];

    protected function casts(): array
    {
        return [
            'id_emprendedor' => 'integer',
            'fecha_reserva' => 'date:Y-m-d',
            'cantidad_personas' => 'integer',
            'monto_total_estimado' => 'float',
        ];
    }

    /** MySQL guarda TIME como "13:00:00"; el front trabaja con "13:00". */
    protected function horaLlegada(): Attribute
    {
        return Attribute::get(fn (?string $valor) => $valor ? substr($valor, 0, 5) : null);
    }

    public function detalles(): HasMany
    {
        return $this->hasMany(SolicitudDetalle::class, 'id_solicitud', 'id_solicitud');
    }
}
