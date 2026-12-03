<?php

namespace App\Modules\G2_Gastronomia\Support;

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

/** Constantes y validaciones comunes del bloque 2 (Gastronomía). */
final class Bloque2
{
    public const ID = 2;
    public const TIPO = 'gas_plato';
    public const ESTADOS_PLATO = ['borrador', 'publicado', 'agotado', 'oculto'];
    public const TIEMPOS_MENU = ['entrada', 'fondo', 'postre', 'bebida'];
    public const TIPOS_UBICACION = ['punto_venta', 'feria', 'taller', 'punto_encuentro'];

    /** Devuelve el emprendedor si pertenece al bloque 2; si no, aborta con 404. */
    public static function emprendedor(int $id): object
    {
        $e = DB::table('emprendedores')->where('id_emprendedor', $id)->where('id_bloque', self::ID)->first();
        abort_unless($e, 404, 'El emprendedor no pertenece al bloque de Gastronomía.');

        return $e;
    }

    /** Regla de validación: id_emprendedor existe y es del bloque 2. */
    public static function reglaEmprendedor(): string
    {
        return 'exists:emprendedores,id_emprendedor,id_bloque,' . self::ID;
    }

    /** Regla de validación: categoría activa del bloque 2. */
    public static function reglaCategoria(): string
    {
        return 'exists:categorias,id_categoria,id_bloque,' . self::ID;
    }

    /** Slug único de plato dentro del emprendedor (uq_gas_platos_slug). */
    public static function slugPlato(string $nombre, int $idEmprendedor, ?int $ignorar = null): string
    {
        $base = Str::slug($nombre) ?: 'plato';
        $base = Str::limit($base, 150, '');
        $slug = $base;
        $n = 2;

        while (DB::table('gas_platos')
            ->where('id_emprendedor', $idEmprendedor)
            ->where('slug', $slug)
            ->when($ignorar, fn ($q) => $q->where('id_plato', '<>', $ignorar))
            ->exists()) {
            $slug = $base . '-' . $n++;
        }

        return $slug;
    }

    /** Slug global único de emprendedor (uq_emprendedores_slug). */
    public static function slugEmprendedor(string $nombre, int $ignorar): string
    {
        $base = Str::limit(Str::slug($nombre) ?: 'emprendimiento', 150, '');
        $slug = $base;
        $n = 2;

        while (DB::table('emprendedores')->where('slug', $slug)->where('id_emprendedor', '<>', $ignorar)->exists()) {
            $slug = $base . '-' . $n++;
        }

        return $slug;
    }

    /** Una ficha está completa cuando ya no tiene los datos de relleno del script v03. */
    public static function fichaCompleta(object $e): bool
    {
        return ! Str::startsWith($e->nombre_publico, 'Por confirmar')
            && ! Str::startsWith($e->nombre_emprendimiento, 'Emprendimiento G2-');
    }
}
