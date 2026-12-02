<?php

namespace App\Modules\G2_Gastronomia\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;

/**
 * Catálogo del Grupo 2. Hereda index, show y adminIndex del núcleo.
 * Añade aquí los métodos propios del módulo (crear, editar, publicar, subir imágenes...).
 * Las tablas que este grupo puede modificar son las de su prefijo.
 */
class PlatoController extends ModuloCatalogoController
{
    protected string $tipo = 'gas_plato';
}
