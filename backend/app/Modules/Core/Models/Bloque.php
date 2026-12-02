<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

/** Bloque productivo G1..G6. La PK es fija (1..6), no autoincremental. */
class Bloque extends Model
{
    protected $table = 'bloques';
    protected $primaryKey = 'id_bloque';
    public $incrementing = false;
    protected $fillable = ['nombre_comercial', 'descripcion', 'color_hex', 'icono', 'imagen_portada', 'whatsapp_soporte', 'orden', 'activo'];
    protected $casts = ['activo' => 'boolean'];

    public function emprendedores(): HasMany
    {
        return $this->hasMany(Emprendedor::class, 'id_bloque', 'id_bloque');
    }

    /** Acepta id (1), código (G1) o slug (artesanias). */
    public static function resolver(string|int $valor): ?self
    {
        return static::query()
            ->where('id_bloque', is_numeric($valor) ? (int) $valor : 0)
            ->orWhere('codigo', strtoupper((string) $valor))
            ->orWhere('slug', (string) $valor)
            ->first();
    }
}
