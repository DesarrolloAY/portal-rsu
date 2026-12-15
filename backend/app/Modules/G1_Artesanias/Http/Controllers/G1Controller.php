<?php

namespace App\Modules\G1_Artesanias\Http\Controllers;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

/**
 * Base de los controladores del panel G1.
 * El portal no trae traducciones de validación, así que los mensajes van aquí, en español sencillo.
 */
abstract class G1Controller extends Controller
{
    private const MENSAJES = [
        'required' => 'Falta completar :attribute.',
        'required_without' => 'Falta completar :attribute.',
        'string' => ':attribute debe ser un texto.',
        'max' => ':attribute es demasiado largo.',
        'max.numeric' => ':attribute no puede ser mayor que :max.',
        'max.array' => 'Puede elegir como máximo :max en :attribute.',
        'min.numeric' => ':attribute no puede ser menor que :min.',
        'min.array' => 'Elija al menos :min en :attribute.',
        'numeric' => ':attribute debe ser un número.',
        'integer' => ':attribute debe ser un número entero.',
        'boolean' => ':attribute debe ser sí o no.',
        'array' => ':attribute no es válido.',
        'in' => ':attribute no es una opción válida.',
        'exists' => ':attribute no existe.',
        'regex' => ':attribute no tiene el formato correcto.',
        'date' => ':attribute no es una fecha válida.',
        'before_or_equal' => ':attribute no puede ser una fecha futura.',
        'after_or_equal' => ':attribute debe ser igual o posterior a la fecha de inicio.',
        'image' => ':attribute debe ser una imagen.',
        'mimes' => ':attribute debe ser un archivo :values.',
        'file' => ':attribute debe ser un archivo.',
        'uploaded' => 'No se pudo subir :attribute. Puede que pese más de lo que permite el servidor.',
    ];

    protected function validar(Request $request, array $reglas, array $nombres = []): array
    {
        return $request->validate($reglas, self::MENSAJES, $nombres);
    }
}
