<?php

namespace App\Modules\Core\Http\Controllers;

use App\Modules\Core\Models\Auditoria;
use App\Modules\Core\Models\Emprendedor;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

/**
 * Número de WhatsApp al que llegan los pedidos, editable por el admin de cada bloque.
 * El permiso lo controla el middleware module.access, que deja el bloque en el request.
 */
class WhatsAppEmprendedorController extends Controller
{
    private const REGLA = ['required', 'string', 'regex:/^9[0-9]{8}$/'];

    private const MENSAJES = [
        'telefono_whatsapp.required' => 'Escribe el número de WhatsApp.',
        'telefono_whatsapp.regex' => 'El número debe tener 9 dígitos y empezar en 9.',
    ];

    public function index(Request $request): JsonResponse
    {
        $emprendedores = Emprendedor::where('id_bloque', $request->attributes->get('bloque')->id_bloque)
            ->orderByRaw("estado = 'publicado' DESC")
            ->orderBy('nombre_emprendimiento')
            ->get(['id_emprendedor', 'codigo', 'nombre_publico', 'nombre_emprendimiento', 'estado', 'telefono_whatsapp']);

        return response()->json(['emprendedores' => $emprendedores]);
    }

    /** Cambia el número de un emprendedor del bloque. */
    public function update(Request $request): JsonResponse
    {
        $datos = $request->validate(['telefono_whatsapp' => self::REGLA], self::MENSAJES);
        $idBloque = $request->attributes->get('bloque')->id_bloque;

        // El filtro por bloque impide tocar emprendedores de otro grupo.
        $emprendedor = Emprendedor::where('id_bloque', $idBloque)->findOrFail((int) $request->route('emprendedor'));
        $anterior = $emprendedor->telefono_whatsapp;
        $emprendedor->update($datos);

        Auditoria::registrar($request, 'cambiar_whatsapp', 'emprendedores', $emprendedor->id_emprendedor,
            ['antes' => $anterior, 'despues' => $datos['telefono_whatsapp']], $idBloque);

        return response()->json(['message' => 'Número guardado.']);
    }

    /** Pone el mismo número a todos los emprendedores del bloque. */
    public function updateTodos(Request $request): JsonResponse
    {
        $datos = $request->validate(['telefono_whatsapp' => self::REGLA], self::MENSAJES);
        $idBloque = $request->attributes->get('bloque')->id_bloque;

        $cantidad = Emprendedor::where('id_bloque', $idBloque)->update($datos);

        Auditoria::registrar($request, 'cambiar_whatsapp_bloque', 'emprendedores', null,
            ['numero' => $datos['telefono_whatsapp'], 'cantidad' => $cantidad], $idBloque);

        return response()->json(['message' => 'Número aplicado a todos los emprendedores del grupo.']);
    }
}
