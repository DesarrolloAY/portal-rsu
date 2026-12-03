<?php

namespace App\Modules\G2_Gastronomia\Models;

use App\Modules\Core\Models\Emprendedor;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Plato extends Model
{
    protected $table = 'gas_platos';
    protected $primaryKey = 'id_plato';
    protected $fillable = ['id_emprendedor', 'id_categoria', 'nombre', 'slug', 'descripcion', 'porcion', 'precio',
        'disponible_hoy', 'anticipacion_horas', 'estado'];
    protected $casts = ['precio' => 'decimal:2', 'disponible_hoy' => 'boolean', 'anticipacion_horas' => 'integer'];

    public function emprendedor(): BelongsTo
    {
        return $this->belongsTo(Emprendedor::class, 'id_emprendedor', 'id_emprendedor');
    }

    public function categoria(): BelongsTo
    {
        return $this->belongsTo(Categoria::class, 'id_categoria', 'id_categoria');
    }

    public function imagenes(): HasMany
    {
        return $this->hasMany(PlatoImagen::class, 'id_plato', 'id_plato')->orderByDesc('es_principal')->orderBy('orden');
    }

    public function ingredientes(): BelongsToMany
    {
        return $this->belongsToMany(Ingrediente::class, 'gas_plato_ingredientes', 'id_plato', 'id_ingrediente');
    }
}
