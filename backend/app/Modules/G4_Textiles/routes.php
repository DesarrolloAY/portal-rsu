<?php

/*
| Rutas del Grupo 4 — se publican bajo /api/g4/...
| Este archivo es PROPIEDAD del Grupo 4: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g4 (module.access:4).
*/

use App\Modules\G4_Textiles\Http\Controllers\PrendaController;
use Illuminate\Support\Facades\Route;

// ---------- Públicas (navegación sin login) ----------
Route::get('catalogo', [PrendaController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [PrendaController::class, 'show'])->whereNumber('id')->name('catalogo.show');
Route::get('tallas', [PrendaController::class, 'tallas'])->name('tallas');
Route::get('colores', [PrendaController::class, 'colores'])->name('colores');
Route::get('categorias', [PrendaController::class, 'categorias'])->name('categorias');
Route::get('materiales', [PrendaController::class, 'materialesDisponibles'])->name('materiales');

// ---------- Panel del bloque 4 ----------
Route::middleware(['auth:sanctum', 'module.access:4'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [PrendaController::class, 'adminIndex'])->name('items.index');

    Route::post('categorias', [PrendaController::class, 'storeCategoria'])->name('categorias.store');
    Route::post('materiales', [PrendaController::class, 'storeMaterial'])->name('materiales.store');

    Route::post('productos', [PrendaController::class, 'store'])->name('productos.store');
    Route::put('productos/{id}', [PrendaController::class, 'update'])->whereNumber('id')->name('productos.update');
    Route::patch('productos/{id}/estado', [PrendaController::class, 'cambiarEstado'])->whereNumber('id')->name('productos.estado');
    Route::delete('productos/{id}', [PrendaController::class, 'destroy'])->whereNumber('id')->name('productos.destroy');

    Route::post('productos/{id}/variantes', [PrendaController::class, 'storeVariante'])->whereNumber('id')->name('variantes.store');
    Route::put('productos/{id}/variantes/{variante}', [PrendaController::class, 'updateVariante'])->whereNumber('id')->whereNumber('variante')->name('variantes.update');
    Route::delete('productos/{id}/variantes/{variante}', [PrendaController::class, 'destroyVariante'])->whereNumber('id')->whereNumber('variante')->name('variantes.destroy');

    Route::post('productos/{id}/imagenes', [PrendaController::class, 'storeImagen'])->whereNumber('id')->name('imagenes.store');
    Route::patch('productos/{id}/imagenes/{imagen}/principal', [PrendaController::class, 'marcarImagenPrincipal'])->whereNumber('id')->whereNumber('imagen')->name('imagenes.principal');
    Route::delete('productos/{id}/imagenes/{imagen}', [PrendaController::class, 'destroyImagen'])->whereNumber('id')->whereNumber('imagen')->name('imagenes.destroy');

    Route::put('productos/{id}/materiales', [PrendaController::class, 'sincronizarMateriales'])->whereNumber('id')->name('materiales.sync');
});
