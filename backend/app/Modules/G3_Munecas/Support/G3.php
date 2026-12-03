<?php

namespace App\Modules\G3_Munecas\Support;

use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

final class G3
{
    public const BLOQUE = 3;
    public const IMAGEN = ['image', 'mimes:jpg,jpeg,png,webp'];

    public static function guardarImagen(UploadedFile $archivo, string $carpeta): string
    {
        $ruta = $archivo->store('g3/' . $carpeta, 'public');

        return rtrim(config('app.url'), '/') . '/storage/' . $ruta;
    }

    public static function borrarImagen(?string $url): void
    {
        if (! $url) {
            return;
        }

        $marca = '/storage/g3/';
        $pos = strpos($url, $marca);
        if ($pos !== false) {
            $ruta = 'g3/' . substr($url, $pos + strlen($marca));
            if (! str_contains($ruta, '..')) {
                Storage::disk('public')->delete($ruta);
            }
        }
    }

    public static function slugUnico(string $nombre, int $idEmprendedor, ?int $idProducto = null): string
    {
        $base = Str::slug($nombre);
        $slug = $base !== '' ? $base : 'producto';
        $contador = 2;

        while (true) {
            $existe = \DB::table('mun_productos')
                ->where('id_emprendedor', $idEmprendedor)
                ->where('slug', $slug)
                ->when($idProducto, fn ($query) => $query->where('id_producto', '<>', $idProducto))
                ->exists();

            if (! $existe) {
                return $slug;
            }

            $slug = $base . '-' . $contador++;
        }
    }
}
