<?php

/*
| Rutas del Grupo 2 — se publican bajo /api/g2/...
| Este archivo es PROPIEDAD del Grupo 2: ningún otro grupo lo edita.
| Lectura pública · escritura con auth:sanctum + module.access:2 (superadmin o admin_g2).
*/

use App\Modules\G2_Gastronomia\Http\Controllers\EmprendedorController;
use App\Modules\G2_Gastronomia\Http\Controllers\MenuController;
use App\Modules\G2_Gastronomia\Http\Controllers\PedidoController;
use App\Modules\G2_Gastronomia\Http\Controllers\PlatoController;
use App\Modules\G2_Gastronomia\Http\Controllers\ReporteController;
use Illuminate\Support\Facades\Route;

// ---------- Públicas (navegación sin login) ----------
Route::get('catalogo', [PlatoController::class, 'index'])->name('catalogo.index');
Route::get('catalogo/{id}', [PlatoController::class, 'show'])->whereNumber('id')->name('catalogo.show');
Route::get('categorias', [PlatoController::class, 'categorias'])->name('categorias');
Route::get('menus', [MenuController::class, 'publicos'])->name('menus');
Route::get('cocineras', [EmprendedorController::class, 'index'])->name('cocineras.index');
Route::get('cocineras/{slug}', [EmprendedorController::class, 'show'])->name('cocineras.show');

// ---------- Panel del bloque 2 ----------
Route::middleware(['auth:sanctum', 'module.access:2'])->prefix('admin')->name('admin.')->group(function () {
    Route::get('items', [PlatoController::class, 'adminIndex'])->name('items.index');
    Route::get('resumen', [ReporteController::class, 'resumen'])->name('resumen');

    // Platos, fotos e ingredientes
    Route::get('platos', [PlatoController::class, 'adminPlatos'])->name('platos.index');
    Route::post('platos', [PlatoController::class, 'store'])->name('platos.store');
    Route::get('platos/{id}', [PlatoController::class, 'adminShow'])->whereNumber('id')->name('platos.show');
    Route::put('platos/{id}', [PlatoController::class, 'update'])->whereNumber('id')->name('platos.update');
    Route::patch('platos/{id}/estado', [PlatoController::class, 'cambiarEstado'])->whereNumber('id')->name('platos.estado');
    Route::delete('platos/{id}', [PlatoController::class, 'destroy'])->whereNumber('id')->name('platos.destroy');
    Route::post('platos/{id}/imagenes', [PlatoController::class, 'agregarImagen'])->whereNumber('id')->name('platos.imagenes.store');
    Route::patch('platos/{id}/imagenes/{img}/principal', [PlatoController::class, 'imagenPrincipal'])->whereNumber(['id', 'img'])->name('platos.imagenes.principal');
    Route::delete('platos/{id}/imagenes/{img}', [PlatoController::class, 'borrarImagen'])->whereNumber(['id', 'img'])->name('platos.imagenes.destroy');
    Route::get('ingredientes', [PlatoController::class, 'ingredientes'])->name('ingredientes.index');
    Route::post('ingredientes', [PlatoController::class, 'crearIngrediente'])->name('ingredientes.store');
    Route::get('categorias', [PlatoController::class, 'adminCategorias'])->name('categorias');

    // Menús
    Route::get('menus', [MenuController::class, 'index'])->name('menus.index');
    Route::post('menus', [MenuController::class, 'store'])->name('menus.store');
    Route::put('menus/{id}', [MenuController::class, 'update'])->whereNumber('id')->name('menus.update');
    Route::delete('menus/{id}', [MenuController::class, 'destroy'])->whereNumber('id')->name('menus.destroy');

    // Pedidos (lectura; el estado se cambia con PATCH /api/core/pedidos/{id}/estado)
    Route::get('pedidos', [PedidoController::class, 'index'])->name('pedidos.index');

    // Emprendedores: ficha, consentimiento, publicación, horarios y ubicaciones
    Route::get('emprendedores', [EmprendedorController::class, 'adminIndex'])->name('emprendedores.index');
    Route::get('emprendedores/{id}', [EmprendedorController::class, 'adminShow'])->whereNumber('id')->name('emprendedores.show');
    Route::put('emprendedores/{id}', [EmprendedorController::class, 'update'])->whereNumber('id')->name('emprendedores.update');
    Route::post('emprendedores/{id}/consentimientos', [EmprendedorController::class, 'registrarConsentimiento'])->whereNumber('id')->name('consentimientos.store');
    Route::patch('consentimientos/{id}/revocar', [EmprendedorController::class, 'revocarConsentimiento'])->whereNumber('id')->name('consentimientos.revocar');
    Route::patch('emprendedores/{id}/publicar', [EmprendedorController::class, 'publicar'])->whereNumber('id')->name('emprendedores.publicar');
    Route::patch('emprendedores/{id}/despublicar', [EmprendedorController::class, 'despublicar'])->whereNumber('id')->name('emprendedores.despublicar');
    Route::put('emprendedores/{id}/horarios', [EmprendedorController::class, 'horarios'])->whereNumber('id')->name('emprendedores.horarios');
    Route::post('emprendedores/{id}/ubicaciones', [EmprendedorController::class, 'crearUbicacion'])->whereNumber('id')->name('ubicaciones.store');
    Route::put('ubicaciones/{id}', [EmprendedorController::class, 'actualizarUbicacion'])->whereNumber('id')->name('ubicaciones.update');
    Route::delete('ubicaciones/{id}', [EmprendedorController::class, 'borrarUbicacion'])->whereNumber('id')->name('ubicaciones.destroy');
});
