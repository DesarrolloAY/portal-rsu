<?php

/*
|--------------------------------------------------------------------------
| API del Portal RSU — archivo del NÚCLEO (Grupo 7). Solo lectura para G1–G6.
|--------------------------------------------------------------------------
| /api/core/...  → login único, catálogo global, pedidos a WhatsApp, comentarios, FAQ
| /api/g1/... a /api/g6/...  → cada grupo edita SOLO app/Modules/<SuModulo>/routes.php
*/

use App\Modules\Core\Http\Controllers\AuthController;
use App\Modules\Core\Http\Controllers\CatalogoController;
use App\Modules\Core\Http\Controllers\ComentarioController;
use App\Modules\Core\Http\Controllers\FaqController;
use App\Modules\Core\Http\Controllers\PedidoWhatsAppController;
use App\Modules\Core\Http\Controllers\WhatsAppEmprendedorController;
use Illuminate\Support\Facades\Route;

Route::prefix('core')->name('core.')->group(function () {

    // ---------- Público: el portal se navega sin iniciar sesión ----------
    Route::get('bloques', [CatalogoController::class, 'bloques'])->name('bloques');
    Route::get('catalogo', [CatalogoController::class, 'catalogo'])->name('catalogo');
    Route::get('emprendedores', [CatalogoController::class, 'emprendedores'])->name('emprendedores');
    Route::get('emprendedores/{slug}', [CatalogoController::class, 'emprendedor'])->name('emprendedores.show');
    Route::get('faqs', [FaqController::class, 'index'])->name('faqs');
    Route::get('comentarios', [ComentarioController::class, 'index'])->name('comentarios.index');

    // ---------- Autenticación (login bajo demanda) ----------
    Route::middleware('throttle:10,1')->group(function () {
        Route::post('auth/login', [AuthController::class, 'login'])->name('auth.login');
        Route::post('auth/registro', [AuthController::class, 'registro'])->name('auth.registro');
    });

    // ---------- Requiere sesión ----------
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('auth/me', [AuthController::class, 'me'])->name('auth.me');
        Route::post('auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

        Route::post('pedidos/whatsapp', [PedidoWhatsAppController::class, 'store'])
            ->middleware('throttle:20,1')->name('pedidos.whatsapp');
        Route::get('pedidos/mios', [PedidoWhatsAppController::class, 'mios'])->name('pedidos.mios');
        Route::patch('pedidos/{pedido}/estado', [PedidoWhatsAppController::class, 'actualizarEstado'])->name('pedidos.estado');

        Route::post('comentarios', [ComentarioController::class, 'store'])
            ->middleware('throttle:10,1')->name('comentarios.store');
        Route::patch('comentarios/{comentario}/respuesta', [ComentarioController::class, 'responder'])->name('comentarios.responder');
        Route::patch('comentarios/{comentario}/estado', [ComentarioController::class, 'moderar'])->name('comentarios.moderar');
        Route::delete('comentarios/{comentario}', [ComentarioController::class, 'destroy'])->name('comentarios.destroy');

        // ---------- Administración por bloque (superadmin o admin_modulo del bloque) ----------
        Route::middleware('module.access')->prefix('admin/bloques/{bloque}')->name('admin.')->group(function () {
            Route::get('comentarios', [ComentarioController::class, 'bandeja'])->name('comentarios');
            Route::post('faqs', [FaqController::class, 'store'])->name('faqs.store');
            Route::put('faqs/{faq}', [FaqController::class, 'update'])->name('faqs.update');
            Route::delete('faqs/{faq}', [FaqController::class, 'destroy'])->name('faqs.destroy');
            Route::get('whatsapp', [WhatsAppEmprendedorController::class, 'index'])->name('whatsapp.index');
            Route::put('whatsapp', [WhatsAppEmprendedorController::class, 'updateTodos'])->name('whatsapp.todos');
            Route::put('whatsapp/{emprendedor}', [WhatsAppEmprendedorController::class, 'update'])->whereNumber('emprendedor')->name('whatsapp.update');
        });
    });
});

// ---------- Módulos G1..G6: cada grupo programa en su propio archivo ----------
$modulos = [
    'g1' => 'G1_Artesanias',
    'g2' => 'G2_Gastronomia',
    'g3' => 'G3_Munecas',
    'g4' => 'G4_Textiles',
    'g5' => 'G5_Recreacion',
    'g6' => 'G6_Naturales',
];

foreach ($modulos as $prefijo => $carpeta) {
    Route::prefix($prefijo)->name("{$prefijo}.")
        ->group(base_path("app/Modules/{$carpeta}/routes.php"));
}
