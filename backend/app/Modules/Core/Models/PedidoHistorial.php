<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;

/** Lo llenan los triggers trg_pedidos_ai / trg_pedidos_au; solo lectura desde Laravel. */
class PedidoHistorial extends Model
{
    protected $table = 'pedido_historial';
    protected $primaryKey = 'id_historial';
    public $timestamps = false;
    protected $casts = ['created_at' => 'datetime'];
}
