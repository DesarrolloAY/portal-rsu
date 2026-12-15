<?php

/*
| Rutas del Grupo 3 — se publican bajo /api/g3/...
| Este archivo es PROPIEDAD del Grupo 3: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g3.
*/

use App\Modules\G3_Munecas\Http\Controllers\JugueteController;
use App\Modules\G3_Munecas\Http\Controllers\ConfiguracionController;
use App\Modules\G3_Munecas\Http\Controllers\ProductoController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [JugueteController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [JugueteController::class, 'show'])->whereNumber('id')->name('catalogo.show');
Route::get('configuracion', [ConfiguracionController::class, 'show'])->name('configuracion.show');

// Panel del bloque 3
Route::middleware(['auth:sanctum', 'module.access:3'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [JugueteController::class, 'adminIndex'])->name('items.index');
    Route::get('opciones', [ProductoController::class, 'opciones'])->name('opciones');
    Route::get('productos', [ProductoController::class, 'index'])->name('productos.index');
    Route::post('productos', [ProductoController::class, 'store'])->name('productos.store');
    Route::get('productos/{id}', [ProductoController::class, 'show'])->name('productos.show');
    Route::put('productos/{id}', [ProductoController::class, 'update'])->name('productos.update');
    Route::delete('productos/{id}', [ProductoController::class, 'destroy'])->name('productos.destroy');
    Route::post('productos/{id}/fotos', [ProductoController::class, 'subirFotos'])->name('productos.fotos');
    Route::put('fotos/{id}/principal', [ProductoController::class, 'principal'])->name('fotos.principal');
    Route::delete('fotos/{id}', [ProductoController::class, 'borrarFoto'])->name('fotos.destroy');
    Route::get('faqs', [ConfiguracionController::class, 'faqs'])->name('faqs.index');
    Route::put('configuracion', [ConfiguracionController::class, 'update'])->name('configuracion.update');
    // Route::post('items', [JugueteController::class, 'store'])->name('items.store');
});
