<?php

namespace App\Modules\G5_Recreacion\Models;

use Illuminate\Database\Eloquent\Model;

/** Fila de `tur_consulta`: dudas que los visitantes envían a un emprendedor. */
class Consulta extends Model
{
    public const UPDATED_AT = null;

    protected $table = 'tur_consulta';

    protected $primaryKey = 'id_consulta';

    protected $fillable = [
        'id_emprendedor', 'id_catalogo', 'remitente_nombre', 'remitente_telefono',
        'mensaje_consulta', 'respuesta_emprendedor', 'estado_atencion',
    ];

    protected function casts(): array
    {
        return ['id_emprendedor' => 'integer', 'id_catalogo' => 'integer'];
    }
}
