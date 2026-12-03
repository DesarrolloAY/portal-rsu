<?php

namespace App\Modules\G6_Naturales\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Modules\Core\Models\Auditoria;
use App\Modules\G6_Naturales\Models\Producto;
use App\Modules\G6_Naturales\Models\ProductoImagen;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/** Imágenes de pn_producto_imagenes (hasta 6 por producto; JPG/PNG/WebP de hasta 3 MB). */
class ImagenProductoController extends Controller
{
    private const BLOQUE = 6;
    private const MAX = 6;

    public function store(Request $request, int $id): JsonResponse
    {
        $producto = $this->producto($id);
        $datos = $request->validate([
            'imagen' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:3072'],
            'texto_alternativo' => ['nullable', 'string', 'max:150'],
        ], [
            'imagen.required' => 'Elija una foto del producto.',
            'imagen.image' => 'El archivo debe ser una imagen.',
            'imagen.mimes' => 'Use una foto JPG, PNG o WebP.',
            'imagen.max' => 'La foto pesa demasiado (máximo 3 MB).',
        ]);

        if (ProductoImagen::where('id_producto', $id)->count() >= self::MAX) {
            return response()->json(['message' => 'Cada producto admite hasta '.self::MAX.' fotos.'], 422);
        }

        $ruta = $request->file('imagen')->store('g6/productos', 'public');
        $primera = ! ProductoImagen::where('id_producto', $id)->exists();

        $img = ProductoImagen::create([
            'id_producto' => $id,
            'url_imagen' => Storage::disk('public')->url($ruta),
            'texto_alternativo' => $datos['texto_alternativo'] ?? $producto->nombre,
            'es_principal' => $primera,
            'orden' => ProductoImagen::where('id_producto', $id)->count(),
        ]);
        Auditoria::registrar($request, 'g6.imagen.subir', 'pn_producto_imagenes', $img->id_imagen, [], self::BLOQUE);

        return response()->json($img, 201);
    }

    public function principal(Request $request, int $id): JsonResponse
    {
        $img = $this->imagen($id);
        DB::transaction(function () use ($img) {
            ProductoImagen::where('id_producto', $img->id_producto)->update(['es_principal' => 0]);
            $img->update(['es_principal' => 1]);
        });

        return response()->json($img->fresh());
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $img = $this->imagen($id);
        $eraPrincipal = $img->es_principal;
        $producto = $img->id_producto;
        $url = $img->url_imagen;
        $img->delete();

        $base = Storage::disk('public')->url('');
        if (str_starts_with($url, $base)) {
            Storage::disk('public')->delete(substr($url, strlen($base)));
        }
        if ($eraPrincipal) {
            ProductoImagen::where('id_producto', $producto)->orderBy('orden')->orderBy('id_imagen')->first()?->update(['es_principal' => 1]);
        }
        Auditoria::registrar($request, 'g6.imagen.eliminar', 'pn_producto_imagenes', $id, [], self::BLOQUE);

        return response()->json(['message' => 'Foto eliminada.']);
    }

    private function producto(int $id): Producto
    {
        return Producto::whereIn('id_emprendedor', fn ($q) => $q->select('id_emprendedor')->from('emprendedores')->where('id_bloque', self::BLOQUE))->findOrFail($id);
    }

    private function imagen(int $id): ProductoImagen
    {
        $img = ProductoImagen::findOrFail($id);
        $this->producto($img->id_producto); // 404 si el producto no es del bloque 6

        return $img;
    }
}
