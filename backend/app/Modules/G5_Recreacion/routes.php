<?php

/*
| Rutas del Grupo 5 — se publican bajo /api/g5/...
| Este archivo es PROPIEDAD del Grupo 5: ningún otro grupo lo edita.
| Las rutas /admin/... ya están protegidas: solo superadmin o admin_g5.
*/

use App\Modules\G5_Recreacion\Http\Controllers\ExperienciaController;
use Illuminate\Support\Facades\Route;

// Públicas (navegación sin login)
Route::get('catalogo', [ExperienciaController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [ExperienciaController::class, 'show'])->whereNumber('id')->name('catalogo.show');

// Panel del bloque 5
Route::middleware(['auth:sanctum', 'module.access:5'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [ExperienciaController::class, 'adminIndex'])->name('items.index');
    // Route::post('items', [ExperienciaController::class, 'store'])->name('items.store');
});
