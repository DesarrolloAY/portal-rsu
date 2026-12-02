<?php

namespace App\Modules\Core\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Pedido extends Model
{
    public const ESTADOS = ['enviado_whatsapp', 'confirmado', 'entregado', 'cancelado'];

    protected $table = 'pedidos';
    protected $primaryKey = 'id_pedido';
    protected $fillable = ['codigo', 'id_bloque', 'id_emprendedor', 'user_id', 'nombre_cliente', 'telefono_cliente',
        'total', 'moneda', 'estado', 'mensaje_whatsapp', 'notas_cliente'];
    protected $casts = ['total' => 'decimal:2'];

    public function emprendedor(): BelongsTo
    {
        return $this->belongsTo(Emprendedor::class, 'id_emprendedor', 'id_emprendedor');
    }

    public function cliente(): BelongsTo
    {
        return $this->belongsTo(User::class, 'user_id', 'id');
    }

    public function historial(): HasMany
    {
        return $this->hasMany(PedidoHistorial::class, 'id_pedido', 'id_pedido')->orderBy('created_at');
    }
}
