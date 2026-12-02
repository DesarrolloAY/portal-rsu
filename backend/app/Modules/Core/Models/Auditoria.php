<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;

class Auditoria extends Model
{
    protected $table = 'auditoria';
    protected $primaryKey = 'id_auditoria';
    public const UPDATED_AT = null;
    protected $fillable = ['user_id', 'id_bloque', 'accion', 'tabla_afectada', 'id_registro', 'detalle', 'ip'];
    protected $casts = ['detalle' => 'array'];

    public static function registrar(Request $request, string $accion, ?string $tabla = null, ?int $idRegistro = null,
        array $detalle = [], ?int $idBloque = null): void
    {
        static::create([
            'user_id' => $request->user()?->id,
            'id_bloque' => $idBloque,
            'accion' => $accion,
            'tabla_afectada' => $tabla,
            'id_registro' => $idRegistro,
            'detalle' => $detalle ?: null,
            'ip' => $request->ip(),
        ]);
    }
}
