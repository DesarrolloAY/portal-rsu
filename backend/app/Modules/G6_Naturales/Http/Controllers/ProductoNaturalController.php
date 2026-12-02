<?php

namespace App\Modules\G6_Naturales\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;

/**
 * Catálogo del Grupo 6. Hereda index, show y adminIndex del núcleo.
 * Añade aquí los métodos propios del módulo (crear, editar, publicar, subir imágenes...).
 * Las tablas que este grupo puede modificar son las de su prefijo.
 */
class ProductoNaturalController extends ModuloCatalogoController
{
    protected string $tipo = 'pn_producto';
}
