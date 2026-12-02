<?php

/*
| Rutas del Grupo 4 — se publican bajo /api/g4/...
| Este archivo es PROPIEDAD del Grupo 4: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g4.
*/

use App\Modules\G4_Textiles\Http\Controllers\PrendaController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [PrendaController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [PrendaController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 4
Route::middleware(['auth:sanctum', 'module.access:4'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [PrendaController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [PrendaController::class, 'store'])->name('items.store');
});
