<?php

namespace App\Modules\G2_Gastronomia\Support;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Guarda imágenes enviadas como data URL (base64) en storage/app/public/g2.
 * El cliente HTTP del núcleo solo envía JSON, por eso no usamos multipart.
 * También acepta URLs https:// (por ejemplo, fotos de Wikimedia Commons con crédito).
 */
final class Imagenes
{
    public const MAX_BYTES = 4 * 1024 * 1024;
    private const MIMES = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];

    public static function guardar(string $valor, string $carpeta, string $campo = 'imagen'): string
    {
        if (Str::startsWith($valor, 'https://')) {
            if (strlen($valor) > 255) {
                throw ValidationException::withMessages([$campo => 'La dirección de la imagen es demasiado larga.']);
            }

            return $valor;
        }

        if (! preg_match('#^data:image/[a-z+.-]+;base64,(.+)$#s', $valor, $m)) {
            throw ValidationException::withMessages([$campo => 'Envía una foto JPG, PNG o WEBP.']);
        }

        $bytes = base64_decode($m[1], true);
        if ($bytes === false || $bytes === '') {
            throw ValidationException::withMessages([$campo => 'La foto está dañada. Intenta con otra.']);
        }
        if (strlen($bytes) > self::MAX_BYTES) {
            throw ValidationException::withMessages([$campo => 'La foto pesa más de 4 MB.']);
        }

        // Verifica el tipo REAL del archivo, no el que declara el navegador.
        $mime = (new \finfo(FILEINFO_MIME_TYPE))->buffer($bytes);
        if (! isset(self::MIMES[$mime])) {
            throw ValidationException::withMessages([$campo => 'Solo se aceptan fotos JPG, PNG o WEBP.']);
        }

        $ruta = 'g2/' . trim($carpeta, '/') . '/' . Str::uuid() . '.' . self::MIMES[$mime];
        Storage::disk('public')->put($ruta, $bytes);

        return Storage::disk('public')->url($ruta);
    }

    /** Borra el archivo si fue subido por este módulo (no toca URLs externas). */
    public static function borrar(?string $url): void
    {
        if (! $url) {
            return;
        }
        $base = rtrim(Storage::disk('public')->url(''), '/') . '/';
        if (Str::startsWith($url, $base . 'g2/')) {
            Storage::disk('public')->delete(Str::after($url, $base));
        }
    }
}
