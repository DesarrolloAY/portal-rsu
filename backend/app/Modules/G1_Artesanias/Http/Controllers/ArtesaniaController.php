<?php

namespace App\Modules\G1_Artesanias\Http\Controllers;

use App\Modules\Core\Http\Controllers\ModuloCatalogoController;

/**
 * Catálogo del Grupo 1. Hereda index, show y adminIndex del núcleo.
 * Añade aquí los métodos propios del módulo (crear, editar, publicar, subir imágenes...).
 * Las tablas que este grupo puede modificar son las de su prefijo.
 */
class ArtesaniaController extends ModuloCatalogoController
{
    protected string $tipo = 'art_producto';
}
