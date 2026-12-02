<?php

namespace App\Modules\Core\Support;

/**
 * Registro central de los 6 módulos productivos.
 *
 * Es la ÚNICA fuente de verdad que usa el núcleo (pedidos, comentarios, catálogo) para saber
 * qué tabla corresponde a cada tipo de ítem. Si un grupo cambia el nombre de una tabla o de una
 * columna, lo solicita por Issue al Grupo 7 y se actualiza aquí y en el script SQL maestro.
 */
final class ModuloRegistry
{
    /**
     * tipo_item => configuración.
     *  - bloque:        id_bloque (1..6)
     *  - tabla / pk:    tabla del ítem y su llave primaria
     *  - imagenes:      [tabla, columna FK] de las imágenes del ítem
     *  - detalle:       tabla <prefijo>_pedido_detalles y su columna FK hacia el ítem
     *  - extras:        campos opcionales del carrito => columna del detalle
     */
    public const TIPOS = [
        'art_producto' => [
            'bloque' => 1, 'tabla' => 'art_productos', 'pk' => 'id_producto',
            'imagenes' => ['art_producto_imagenes', 'id_producto'],
            'detalle' => ['tabla' => 'art_pedido_detalles', 'fk' => 'id_producto'],
            'extras' => [],
        ],
        'gas_plato' => [
            'bloque' => 2, 'tabla' => 'gas_platos', 'pk' => 'id_plato',
            'imagenes' => ['gas_plato_imagenes', 'id_plato'],
            'detalle' => ['tabla' => 'gas_pedido_detalles', 'fk' => 'id_plato'],
            'extras' => ['observacion' => 'observacion'],
        ],
        'mun_producto' => [
            'bloque' => 3, 'tabla' => 'mun_productos', 'pk' => 'id_producto',
            'imagenes' => ['mun_producto_imagenes', 'id_producto'],
            'detalle' => ['tabla' => 'mun_pedido_detalles', 'fk' => 'id_producto'],
            'extras' => ['personalizacion' => 'personalizacion'],
        ],
        'tex_producto' => [
            'bloque' => 4, 'tabla' => 'tex_productos', 'pk' => 'id_producto',
            'imagenes' => ['tex_producto_imagenes', 'id_producto'],
            'detalle' => ['tabla' => 'tex_pedido_detalles', 'fk' => 'id_producto'],
            'extras' => ['id_variante' => 'id_variante'],
        ],
        'rec_experiencia' => [
            'bloque' => 5, 'tabla' => 'rec_experiencias', 'pk' => 'id_experiencia',
            'imagenes' => ['rec_experiencia_imagenes', 'id_experiencia'],
            'detalle' => ['tabla' => 'rec_pedido_detalles', 'fk' => 'id_experiencia'],
            'extras' => ['id_fecha' => 'id_fecha'],
        ],
        'pn_producto' => [
            'bloque' => 6, 'tabla' => 'pn_productos', 'pk' => 'id_producto',
            'imagenes' => ['pn_producto_imagenes', 'id_producto'],
            'detalle' => ['tabla' => 'pn_pedido_detalles', 'fk' => 'id_producto'],
            'extras' => [],
        ],
    ];

    /** Tipos válidos para comentarios: el perfil del emprendedor + los 6 tipos de ítem. */
    public static function tiposComentables(): array
    {
        return array_merge(['emprendedor'], array_keys(self::TIPOS));
    }

    public static function tiposItem(): array
    {
        return array_keys(self::TIPOS);
    }

    public static function get(string $tipo): array
    {
        if (! isset(self::TIPOS[$tipo])) {
            throw new \InvalidArgumentException("Tipo de ítem desconocido: {$tipo}");
        }

        return self::TIPOS[$tipo];
    }
}
