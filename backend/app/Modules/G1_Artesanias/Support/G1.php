<?php

namespace App\Modules\G1_Artesanias\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Utilidades del módulo G1 (Artesanías). Todo lo de aquí es propio del Grupo 1.
 */
final class G1
{
    /** id_bloque de Artesanías en la tabla "bloques". */
    public const BLOQUE = 1;

    /** Formatos de imagen aceptados (sin límite de peso propio: manda el php.ini). */
    public const IMAGEN = ['image', 'mimes:jpg,jpeg,png,webp'];

    /** Guarda una imagen pública y devuelve su URL completa (la usan las vistas del núcleo tal cual). */
    public static function guardarImagen(UploadedFile $archivo, string $carpeta): string
    {
        return self::urlImagen($archivo->store('g1/' . $carpeta, 'public'));
    }

    /**
     * URL pública de una imagen del módulo. Se sirve con la ruta propia /api/g1/imagenes/...
     * para no depender de "php artisan storage:link" (que falla en discos que no son NTFS).
     */
    public static function urlImagen(string $ruta): string
    {
        return rtrim(config('app.url'), '/') . '/api/g1/imagenes/' . ltrim(substr($ruta, 3), '/');
    }

    /** Borra del disco una imagen guardada por este módulo (ignora URLs ajenas). */
    public static function borrarImagen(?string $url): void
    {
        if (! $url) {
            return;
        }
        foreach (['/api/g1/imagenes/', '/storage/g1/'] as $marca) {
            $pos = strpos($url, $marca);
            if ($pos !== false) {
                $ruta = 'g1/' . substr($url, $pos + strlen($marca));
                if (! str_contains($ruta, '..')) {
                    Storage::disk('public')->delete($ruta);
                }

                return;
            }
        }
    }

    /** Slug único en una tabla, opcionalmente dentro de un ámbito (ej. id_emprendedor). */
    public static function slugUnico(string $texto, string $tabla, array $ambito = [], ?array $excepto = null): string
    {
        $base = Str::slug($texto) ?: 'item';
        $base = Str::limit($base, 140, '');
        $slug = $base;
        $n = 2;

        while (DB::table($tabla)
            ->where('slug', $slug)
            ->where($ambito)
            ->when($excepto, fn ($q) => $q->where($excepto[0], '!=', $excepto[1]))
            ->exists()) {
            $slug = $base . '-' . $n++;
        }

        return $slug;
    }

    /** ¿El emprendedor pertenece al bloque de Artesanías? */
    public static function esArtesano(int $idEmprendedor): bool
    {
        return DB::table('emprendedores')
            ->where('id_emprendedor', $idEmprendedor)
            ->where('id_bloque', self::BLOQUE)
            ->exists();
    }
}
