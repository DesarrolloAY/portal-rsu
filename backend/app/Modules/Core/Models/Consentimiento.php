<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;

class Consentimiento extends Model
{
    protected $table = 'consentimientos';
    protected $primaryKey = 'id_consentimiento';
    protected $fillable = ['id_emprendedor', 'publica_nombre', 'publica_foto', 'publica_whatsapp', 'version_formato',
        'fecha_otorgado', 'fecha_revocado', 'evidencia_url', 'registrado_por', 'observacion'];
    protected $casts = ['publica_nombre' => 'boolean', 'publica_foto' => 'boolean', 'publica_whatsapp' => 'boolean',
        'fecha_otorgado' => 'date', 'fecha_revocado' => 'date'];
}
