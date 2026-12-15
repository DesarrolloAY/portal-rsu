<?php

/*
| Rutas del Grupo 5 · Experiencias Vivas Cusco — se publican bajo /api/g5/...
| Este archivo es PROPIEDAD del Grupo 5: ningún otro grupo lo edita.
| Sin login propio: el ingreso es el del núcleo (/api/core/auth/login, Sanctum).
|  - /admin/... superadmin o admin_g5 (module.access:5).
|  - /panel/... el emprendedor dueño del emprendimiento (role:emprendedor + vínculo en `emprendedores`).
*/

use App\Modules\G5_Recreacion\Http\Controllers\AdminController;
use App\Modules\G5_Recreacion\Http\Controllers\GestionController;
use App\Modules\G5_Recreacion\Http\Controllers\PublicoController;
use Illuminate\Support\Facades\Route;

// Públicas (sin cuenta). Los envíos tienen límite para frenar el spam.
Route::get('emprendedores', [PublicoController::class, 'emprendedores'])->name('emprendedores');
Route::get('catalogo', [PublicoController::class, 'catalogo'])->name('catalogo');
Route::middleware('throttle:10,1')->group(function () {
    Route::post('solicitudes', [PublicoController::class, 'solicitud'])->name('solicitudes.store');
    Route::post('consultas', [PublicoController::class, 'consulta'])->name('consultas.store');
});

// Lo que comparten el panel del emprendedor y el del admin; cada uno ve solo su alcance.
$gestion = function () {
    Route::get('/', [GestionController::class, 'index'])->name('index');
    Route::get('novedades', [GestionController::class, 'novedades'])->middleware('throttle:60,1')->name('novedades');
    Route::post('items', [GestionController::class, 'crearItem'])->name('items.store');
    Route::patch('items/{id}', [GestionController::class, 'actualizarItem'])->whereNumber('id')->name('items.update');
    Route::delete('items/{id}', [GestionController::class, 'borrarItem'])->whereNumber('id')->name('items.destroy');
    Route::post('items/{id}/foto', [GestionController::class, 'foto'])->whereNumber('id')->middleware('throttle:20,1')->name('items.foto');
    Route::patch('items/{id}/stock', [GestionController::class, 'stock'])->whereNumber('id')->name('items.stock');
    Route::patch('solicitudes/{id}', [GestionController::class, 'solicitud'])->whereNumber('id')->name('solicitudes.update');
    Route::patch('consultas/{id}', [GestionController::class, 'consulta'])->whereNumber('id')->name('consultas.update');
};

Route::middleware(['auth:sanctum', 'role:emprendedor'])->prefix('panel')->name('panel.')->group($gestion);

Route::middleware(['auth:sanctum', 'module.access:5'])->prefix('admin')->name('admin.')->group(function () use ($gestion) {
    $gestion();
    Route::get('resumen', [AdminController::class, 'resumen'])->name('resumen');
    Route::patch('items/{id}/publicacion', [AdminController::class, 'publicacion'])->whereNumber('id')->name('items.publicacion');
});
