<?php

namespace App\Modules\G1_Artesanias\Database;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;

/**
 * Quita SOLO los datos de prueba del módulo G1 (artesanos G1-DEMO*, sus productos, fotos y pedidos).
 *
 *   php artisan db:seed --class="App\Modules\G1_Artesanias\Database\BorrarDatosPruebaG1"
 */
class BorrarDatosPruebaG1 extends Seeder
{
    public function run(): void
    {
        $ids = DB::table('emprendedores')->where('id_bloque', 1)
            ->where('codigo', 'like', DatosPruebaG1::PREFIJO . '%')->pluck('id_emprendedor');

        if ($ids->isNotEmpty()) {
            DB::transaction(function () use ($ids) {
                // Los pedidos no se borran en cascada desde emprendedores: van primero (con su detalle e historial).
                DB::table('pedidos')->whereIn('id_emprendedor', $ids)->delete();
                DB::table('emprendedores')->whereIn('id_emprendedor', $ids)->delete();
            });
        }

        Storage::disk('public')->deleteDirectory('g1/demo');
        $this->command?->info('Datos de prueba de Artesanías borrados (' . $ids->count() . ' artesano(s)).');
    }
}
