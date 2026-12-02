<?php

/*
| Rutas del Grupo 1 — se publican bajo /api/g1/...
| Este archivo es PROPIEDAD del Grupo 1: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g1.
*/

use App\Modules\G1_Artesanias\Http\Controllers\ArtesaniaController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [ArtesaniaController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [ArtesaniaController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 1
Route::middleware(['auth:sanctum', 'module.access:1'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [ArtesaniaController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [ArtesaniaController::class, 'store'])->name('items.store');
});
