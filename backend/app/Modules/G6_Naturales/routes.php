<?php

/*
| Rutas del Grupo 6 — se publican bajo /api/g6/...
| Este archivo es PROPIEDAD del Grupo 6: ningún otro grupo lo edita.
| Lecturas públicas (sin login). Escrituras: auth:sanctum + module.access:6 (solo superadmin o admin_g6).
*/

use App\Modules\G6_Naturales\Http\Controllers\AsistenteController;
use App\Modules\G6_Naturales\Http\Controllers\ImagenProductoController;
use App\Modules\G6_Naturales\Http\Controllers\ProductoNaturalController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [ProductoNaturalController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [ProductoNaturalController::class, 'show'])->whereNumber('id')->name('catalogo.show');
Route::get('categorias', [ProductoNaturalController::class, 'categorias'])->name('categorias');
Route::get('especialistas', [AsistenteController::class, 'especialistas'])->name('especialistas');

// Panel del bloque 6
Route::middleware(['auth:sanctum', 'module.access:6'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('resumen', [ProductoNaturalController::class, 'resumen'])->name('resumen');
    Route::get('items', [ProductoNaturalController::class, 'adminIndex'])->name('items.index');
    Route::post('items', [ProductoNaturalController::class, 'store'])->name('items.store');
    Route::get('items/{id}', [ProductoNaturalController::class, 'adminShow'])->whereNumber('id')->name('items.show');
    Route::put('items/{id}', [ProductoNaturalController::class, 'update'])->whereNumber('id')->name('items.update');
    Route::delete('items/{id}', [ProductoNaturalController::class, 'destroy'])->whereNumber('id')->name('items.destroy');
    Route::patch('items/{id}/revision', [ProductoNaturalController::class, 'revisar'])->whereNumber('id')->name('items.revision');
    Route::patch('items/{id}/disponibilidad', [ProductoNaturalController::class, 'disponibilidad'])->whereNumber('id')->name('items.disponibilidad');

    Route::post('items/{id}/imagenes', [ImagenProductoController::class, 'store'])->whereNumber('id')->name('imagenes.store');
    Route::patch('imagenes/{id}/principal', [ImagenProductoController::class, 'principal'])->whereNumber('id')->name('imagenes.principal');
    Route::delete('imagenes/{id}', [ImagenProductoController::class, 'destroy'])->whereNumber('id')->name('imagenes.destroy');

    Route::get('emprendedores', [ProductoNaturalController::class, 'emprendedores'])->name('emprendedores');
    Route::get('ingredientes', [ProductoNaturalController::class, 'ingredientes'])->name('ingredientes');
});
