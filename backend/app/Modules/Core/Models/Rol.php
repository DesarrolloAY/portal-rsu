<?php

namespace App\Modules\Core\Models;

use Illuminate\Database\Eloquent\Model;

class Rol extends Model
{
    protected $table = 'roles';
    protected $primaryKey = 'id_rol';
    protected $fillable = ['codigo', 'nombre', 'descripcion'];
}
