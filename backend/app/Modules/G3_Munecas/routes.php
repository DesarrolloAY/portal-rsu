<?php

/*
| Rutas del Grupo 3 — se publican bajo /api/g3/...
| Este archivo es PROPIEDAD del Grupo 3: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g3.
*/

use App\Modules\G3_Munecas\Http\Controllers\JugueteController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [JugueteController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [JugueteController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 3
Route::middleware(['auth:sanctum', 'module.access:3'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [JugueteController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [JugueteController::class, 'store'])->name('items.store');
});
