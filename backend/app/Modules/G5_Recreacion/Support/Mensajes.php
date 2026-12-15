<?php

namespace App\Modules\G5_Recreacion\Support;

/**
 * Mensajes de validación en español del módulo. El portal todavía no trae lang/es,
 * así que sin esto los errores llegarían al visitante como "validation.required".
 */
final class Mensajes
{
    public const VALIDACION = [
        'required' => 'Falta :attribute.',
        'required_if' => 'Falta :attribute.',
        'required_if_accepted' => 'Falta :attribute.',
        'prohibited' => 'No puedes cambiar :attribute.',
        'string' => 'Revisa :attribute.',
        'integer' => ':attribute debe ser un número entero.',
        'numeric' => ':attribute debe ser un número.',
        'boolean' => 'Revisa :attribute.',
        'array' => 'Revisa :attribute.',
        'distinct' => 'Hay ítems repetidos.',
        'email' => 'Escribe un correo válido.',
        'regex' => 'Revisa :attribute.',
        'in' => 'El valor de :attribute no es válido.',
        'exists' => 'El valor de :attribute no es válido.',
        'date_format' => 'Revisa :attribute.',
        'after_or_equal' => ':attribute no puede ser una fecha pasada.',
        'image' => ':attribute debe ser una imagen.',
        'mimes' => ':attribute debe ser JPG, PNG o WebP.',
        'dimensions' => ':attribute debe medir al menos 400 × 300 píxeles.',
        'min.string' => ':attribute debe tener al menos :min caracteres.',
        'min.numeric' => ':attribute debe ser al menos :min.',
        'min.array' => 'Elige al menos :min ítem.',
        'max.string' => ':attribute admite hasta :max caracteres.',
        'max.numeric' => ':attribute no puede pasar de :max.',
        'max.array' => 'Elige hasta :max ítems.',
        'max.file' => ':attribute no puede pesar más de 5 MB.',
    ];

    public const NOMBRES = [
        'id_emprendedor' => 'el emprendedor',
        'id_catalogo' => 'el ítem',
        'tipo_operacion' => 'el tipo de solicitud',
        'cliente_nombre' => 'tu nombre',
        'cliente_telefono' => 'tu celular',
        'cliente_email' => 'tu correo',
        'fecha_reserva' => 'la fecha',
        'hora_llegada' => 'la hora',
        'cantidad_personas' => 'el número de personas',
        'notas_especiales' => 'las notas',
        'detalles' => 'los ítems',
        'detalles.*.id_catalogo' => 'el ítem',
        'detalles.*.cantidad' => 'la cantidad',
        'detalles.*.observacion_item' => 'la observación',
        'remitente_nombre' => 'tu nombre',
        'remitente_telefono' => 'tu celular',
        'mensaje_consulta' => 'tu mensaje',
        'respuesta_emprendedor' => 'la respuesta',
        'estado_atencion' => 'el estado',
        'estado_solicitud' => 'el estado',
        'estado_publicacion' => 'la publicación',
        'verificado_rsu' => 'el sello RSU',
        'en_stock' => 'la disponibilidad',
        'tipo_item' => 'el tipo',
        'titulo' => 'el nombre',
        'descripcion' => 'la descripción',
        'detalles_adicionales' => 'el detalle adicional',
        'precio_referencial' => 'el precio',
        'unidad_medida' => 'la unidad',
        'disponibilidad_dias' => 'los días disponibles',
        'controla_stock' => 'el control de unidades',
        'stock_disponible' => 'las unidades',
        'anticipacion_minima_horas' => 'la anticipación',
        'cupo_maximo_personas' => 'la capacidad',
        'foto' => 'la foto',
        'texto_alternativo' => 'la descripción de la foto',
    ];
}
