<?php

/*
| Rutas del Grupo 2 — se publican bajo /api/g2/...
| Este archivo es PROPIEDAD del Grupo 2: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g2.
*/

use App\Modules\G2_Gastronomia\Http\Controllers\PlatoController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [PlatoController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [PlatoController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 2
Route::middleware(['auth:sanctum', 'module.access:2'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [PlatoController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [PlatoController::class, 'store'])->name('items.store');
});
