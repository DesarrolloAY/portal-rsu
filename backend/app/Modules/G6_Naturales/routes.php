<?php

/*
| Rutas del Grupo 6 — se publican bajo /api/g6/...
| Este archivo es PROPIEDAD del Grupo 6: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g6.
*/

use App\Modules\G6_Naturales\Http\Controllers\ProductoNaturalController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [ProductoNaturalController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [ProductoNaturalController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 6
Route::middleware(['auth:sanctum', 'module.access:6'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [ProductoNaturalController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [ProductoNaturalController::class, 'store'])->name('items.store');
});
