<?php

namespace App\Modules\G2_Gastronomia\Models;

use App\Modules\Core\Models\Emprendedor;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

/** Menú (ej. "Menú del día"): agrupa platos por tiempo (entrada, fondo, postre, bebida). */
class Menu extends Model
{
    protected $table = 'gas_menus';
    protected $primaryKey = 'id_menu';
    public $timestamps = false;
    protected $fillable = ['id_emprendedor', 'nombre', 'fecha', 'precio', 'activo'];
    protected $casts = ['precio' => 'decimal:2', 'activo' => 'boolean', 'fecha' => 'date:Y-m-d'];

    public function emprendedor(): BelongsTo
    {
        return $this->belongsTo(Emprendedor::class, 'id_emprendedor', 'id_emprendedor');
    }

    public function platos(): BelongsToMany
    {
        return $this->belongsToMany(Plato::class, 'gas_menu_platos', 'id_menu', 'id_plato')->withPivot('tiempo');
    }
}
