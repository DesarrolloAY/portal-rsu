<?php

/*
| Rutas del Grupo 1 — se publican bajo /api/g1/...
| Este archivo es PROPIEDAD del Grupo 1: ningún otro grupo lo edita.
| Las rutas /admin/... están protegidas: solo superadmin o admin_g1.
| El carrito, el login y el envío del pedido por WhatsApp son del núcleo (/api/core/...).
*/

use App\Modules\G1_Artesanias\Http\Controllers\Admin\ArtesanoAdminController;
use App\Modules\G1_Artesanias\Http\Controllers\Admin\CatalogoAdminController;
use App\Modules\G1_Artesanias\Http\Controllers\Admin\EventoAdminController;
use App\Modules\G1_Artesanias\Http\Controllers\Admin\PedidoAdminController;
use App\Modules\G1_Artesanias\Http\Controllers\Admin\ProductoAdminController;
use App\Modules\G1_Artesanias\Http\Controllers\ArtesaniaController;
use Illuminate\Support\Facades\Route;

// ---------- Públicas (navegación sin login) ----------
Route::get('catalogo', [ArtesaniaController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [ArtesaniaController::class, 'show'])->whereNumber('id')->name('catalogo.show');
Route::get('categorias', [ArtesaniaController::class, 'categorias'])->name('categorias');
Route::get('artesanos', [ArtesaniaController::class, 'artesanos'])->name('artesanos.index');
Route::get('artesanos/{slug}', [ArtesaniaController::class, 'artesano'])->name('artesanos.show');
Route::get('imagenes/{ruta}', [ArtesaniaController::class, 'imagen'])->where('ruta', '[A-Za-z0-9/_.-]+')->name('imagenes');

// ---------- Panel del bloque 1 (superadmin o admin_g1) ----------
Route::middleware(['auth:sanctum', 'module.access:1'])->prefix('admin')->name('admin.')
    ->where(['id' => '[0-9]+'])
    ->group(function () {
        Route::get('items', [ArtesaniaController::class, 'adminIndex'])->name('items.index');
        Route::get('resumen', [ArtesanoAdminController::class, 'resumen'])->name('resumen');
        Route::get('opciones', [ProductoAdminController::class, 'opciones'])->name('opciones');

        // Artesanos, consentimiento y galería
        Route::get('artesanos', [ArtesanoAdminController::class, 'index'])->name('artesanos.index');
        Route::get('artesanos/{id}', [ArtesanoAdminController::class, 'show'])->name('artesanos.show');
        Route::put('artesanos/{id}', [ArtesanoAdminController::class, 'update'])->name('artesanos.update');
        Route::post('artesanos/{id}/foto', [ArtesanoAdminController::class, 'foto'])->name('artesanos.foto');
        Route::put('artesanos/{id}/estado', [ArtesanoAdminController::class, 'estado'])->name('artesanos.estado');
        Route::post('artesanos/{id}/consentimiento', [ArtesanoAdminController::class, 'consentimiento'])->name('artesanos.consentimiento');
        Route::put('consentimientos/{id}/revocar', [ArtesanoAdminController::class, 'revocar'])->name('consentimientos.revocar');
        Route::post('artesanos/{id}/galeria', [ArtesanoAdminController::class, 'subirGaleria'])->name('galeria.store');
        Route::put('galeria/{id}/portada', [ArtesanoAdminController::class, 'portada'])->name('galeria.portada');
        Route::delete('galeria/{id}', [ArtesanoAdminController::class, 'borrarGaleria'])->name('galeria.destroy');

        // Productos y fotos
        Route::get('productos', [ProductoAdminController::class, 'index'])->name('productos.index');
        Route::post('productos', [ProductoAdminController::class, 'store'])->name('productos.store');
        Route::get('productos/{id}', [ProductoAdminController::class, 'show'])->name('productos.show');
        Route::put('productos/{id}', [ProductoAdminController::class, 'update'])->name('productos.update');
        Route::delete('productos/{id}', [ProductoAdminController::class, 'destroy'])->name('productos.destroy');
        Route::post('productos/{id}/fotos', [ProductoAdminController::class, 'subirFotos'])->name('productos.fotos');
        Route::put('fotos/{id}/principal', [ProductoAdminController::class, 'principal'])->name('fotos.principal');
        Route::delete('fotos/{id}', [ProductoAdminController::class, 'borrarFoto'])->name('fotos.destroy');

        // Categorías y materiales
        Route::get('categorias', [CatalogoAdminController::class, 'categorias'])->name('categorias.index');
        Route::post('categorias', [CatalogoAdminController::class, 'crearCategoria'])->name('categorias.store');
        Route::put('categorias/{id}', [CatalogoAdminController::class, 'editarCategoria'])->name('categorias.update');
        Route::delete('categorias/{id}', [CatalogoAdminController::class, 'borrarCategoria'])->name('categorias.destroy');
        Route::post('materiales', [CatalogoAdminController::class, 'crearMaterial'])->name('materiales.store');

        // Ferias y eventos
        Route::get('eventos', [EventoAdminController::class, 'index'])->name('eventos.index');
        Route::post('eventos', [EventoAdminController::class, 'store'])->name('eventos.store');
        Route::put('eventos/{id}', [EventoAdminController::class, 'update'])->name('eventos.update');
        Route::delete('eventos/{id}', [EventoAdminController::class, 'destroy'])->name('eventos.destroy');

        // Pedidos del bloque (el estado se cambia con PATCH /api/core/pedidos/{id}/estado)
        Route::get('pedidos', [PedidoAdminController::class, 'index'])->name('pedidos.index');
        Route::get('pedidos/{id}', [PedidoAdminController::class, 'show'])->name('pedidos.show');
    });
