<?php

namespace App\Modules\G1_Artesanias\Database;

use App\Modules\G1_Artesanias\Support\G1;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

/**
 * Datos de PRUEBA del módulo G1 (Artesanías). No toca a los 5 emprendedores oficiales G1-E01..E05.
 *
 *   php artisan db:seed --class="App\Modules\G1_Artesanias\Database\DatosPruebaG1"
 *
 * Crea 3 artesanos ficticios (códigos G1-DEMO1..3) con consentimiento, fotos, productos, ferias
 * y pedidos del usuario cliente_demo. Se puede ejecutar varias veces: primero borra la versión anterior.
 * Para quitarlos antes de la presentación: --class="App\Modules\G1_Artesanias\Database\BorrarDatosPruebaG1"
 */
class DatosPruebaG1 extends Seeder
{
    public const PREFIJO = 'G1-DEMO';

    private const BLOQUE = 1;

    public function run(): void
    {
        $this->call(BorrarDatosPruebaG1::class);

        $this->copiarImagenes();
        $categorias = DB::table('categorias')->where('id_bloque', self::BLOQUE)->pluck('id_categoria', 'slug');
        $materiales = $this->materiales();
        $productos = [];

        foreach ($this->artesanos() as $n => $a) {
            $codigo = self::PREFIJO . ($n + 1);

            $id = DB::table('emprendedores')->insertGetId([
                'id_bloque' => self::BLOQUE,
                'codigo' => $codigo,
                'nombre_publico' => $a['nombre'],
                'nombre_emprendimiento' => $a['taller'],
                'slug' => Str::slug($a['taller']) . '-demo',
                'descripcion' => $a['descripcion'],
                'historia' => $a['historia'],
                'foto_perfil' => null,
                'telefono_whatsapp' => $a['whatsapp'],
                'estado' => 'borrador',
            ]);

            // Consentimiento firmado (ficticio) y luego publicación: el trigger exige este orden.
            DB::table('consentimientos')->insert([
                'id_emprendedor' => $id,
                'publica_nombre' => 1,
                'publica_foto' => 1,
                'publica_whatsapp' => 1,
                'fecha_otorgado' => now()->subDays(20)->toDateString(),
                'observacion' => 'Datos de prueba del Grupo 1',
            ]);
            DB::table('emprendedores')->where('id_emprendedor', $id)->update(['estado' => 'publicado']);

            foreach ($a['galeria'] as $orden => $foto) {
                DB::table('emprendedor_galeria')->insert([
                    'id_emprendedor' => $id,
                    'url_imagen' => $this->url($foto),
                    'texto_alternativo' => 'Taller de ' . $a['nombre'],
                    'es_portada' => $orden === 0 ? 1 : 0,
                    'orden' => $orden + 1,
                ]);
            }

            DB::table('ubicaciones')->insert([
                'id_emprendedor' => $id,
                'tipo' => 'punto_venta',
                'nombre_lugar' => $a['punto'],
                'distrito' => $a['distrito'],
                'es_publica' => 1,
            ]);

            foreach ($a['productos'] as $k => $p) {
                $idProducto = DB::table('art_productos')->insertGetId([
                    'id_emprendedor' => $id,
                    'id_categoria' => $categorias[$p['categoria']] ?? null,
                    'nombre' => $p['nombre'],
                    'slug' => Str::slug($p['nombre']),
                    'descripcion' => $p['descripcion'],
                    'tecnica' => $p['tecnica'],
                    'historia_cultural' => $p['historia'],
                    'precio' => $p['precio'],
                    'stock' => $p['stock'],
                    'hecho_a_pedido' => $p['a_pedido'] ? 1 : 0,
                    'estado' => $p['estado'] ?? 'publicado',
                    'created_at' => now()->subDays(($n * 3 + $k) % 9),
                ]);

                foreach ($p['fotos'] as $orden => $foto) {
                    DB::table('art_producto_imagenes')->insert([
                        'id_producto' => $idProducto,
                        'url_imagen' => $this->url($foto),
                        'texto_alternativo' => $p['nombre'],
                        'es_principal' => $orden === 0 ? 1 : 0,
                        'orden' => $orden + 1,
                    ]);
                }

                foreach ($p['materiales'] as $mat) {
                    DB::table('art_producto_materiales')->insert(['id_producto' => $idProducto, 'id_material' => $materiales[$mat]]);
                }

                $productos[] = ['id' => $idProducto, 'id_emprendedor' => $id, 'precio' => $p['precio'], 'nombre' => $p['nombre'], 'taller' => $a['taller']];
            }

            foreach ($a['eventos'] as $e) {
                DB::table('eventos_visita')->insert($e + ['id_bloque' => self::BLOQUE, 'id_emprendedor' => $id]);
            }
        }

        $this->pedidos($productos);

        $this->command?->info('Datos de prueba de Artesanías listos: 3 artesanos, ' . count($productos) . ' productos y 3 pedidos.');
    }

    /** Pedidos del usuario cliente_demo (incluido en el script maestro). */
    private function pedidos(array $productos): void
    {
        $cliente = DB::table('users')->where('username', 'cliente_demo')->first();
        if (! $cliente) {
            $this->command?->warn('No existe cliente_demo: se omiten los pedidos de prueba.');

            return;
        }

        $planes = [
            ['estado' => 'enviado_whatsapp', 'items' => [[0, 1], [1, 2]], 'notas' => 'Recojo el sábado por la mañana.', 'hace' => 0],
            ['estado' => 'confirmado', 'items' => [[4, 1]], 'notas' => null, 'hace' => 2],
            ['estado' => 'entregado', 'items' => [[8, 2]], 'notas' => 'Para regalo, por favor.', 'hace' => 6],
        ];

        foreach ($planes as $i => $plan) {
            $lineas = collect($plan['items'])->map(fn ($it) => ['p' => $productos[$it[0]], 'cantidad' => $it[1]]);
            $p0 = $lineas->first()['p'];
            $total = $lineas->sum(fn ($l) => $l['p']['precio'] * $l['cantidad']);
            $codigo = 'RSU-' . now()->subDays($plan['hace'])->format('ymd') . '-DEMO' . ($i + 1) . 'A';

            $mensaje = "Hola, {$p0['taller']}. Soy {$cliente->name} y quiero hacer este pedido desde el Portal RSU:\n\n*Pedido {$codigo}*\n"
                . $lineas->map(fn ($l) => "- {$l['cantidad']} x {$l['p']['nombre']}")->implode("\n")
                . "\n\n*Total referencial: S/ " . number_format($total, 2) . '*';

            $idPedido = DB::table('pedidos')->insertGetId([
                'codigo' => $codigo,
                'id_bloque' => self::BLOQUE,
                'id_emprendedor' => $p0['id_emprendedor'],
                'user_id' => $cliente->id,
                'nombre_cliente' => $cliente->name,
                'telefono_cliente' => '911111111',
                'total' => $total,
                'estado' => $plan['estado'],
                'mensaje_whatsapp' => $mensaje,
                'notas_cliente' => $plan['notas'],
                'created_at' => now()->subDays($plan['hace']),
            ]);

            foreach ($lineas as $l) {
                DB::table('art_pedido_detalles')->insert([
                    'id_pedido' => $idPedido,
                    'id_producto' => $l['p']['id'],
                    'cantidad' => $l['cantidad'],
                    'precio_unitario' => $l['p']['precio'],
                ]);
            }
        }
    }

    private function materiales(): array
    {
        foreach (['Arcilla', 'Madera', 'Yeso', 'Cedro', 'Pan de oro', 'Semillas', 'Plata', 'Pigmentos naturales'] as $nombre) {
            DB::table('materiales')->insertOrIgnore(['id_bloque' => self::BLOQUE, 'nombre' => $nombre]);
        }

        return DB::table('materiales')->where('id_bloque', self::BLOQUE)->pluck('id_material', 'nombre')->all();
    }

    private function copiarImagenes(): void
    {
        foreach (File::files(__DIR__ . '/imagenes') as $archivo) {
            Storage::disk('public')->put('g1/demo/' . $archivo->getFilename(), File::get($archivo->getPathname()));
        }
    }

    private function url(string $nombre): string
    {
        return G1::urlImagen('g1/demo/' . $nombre . '.jpg');
    }

    private function artesanos(): array
    {
        return [
            [
                'nombre' => 'Julián Ccori Huamán',
                'taller' => 'Cerámica Ccori de Raqchi',
                'whatsapp' => '900000002',
                'punto' => 'Feria artesanal de Raqchi',
                'distrito' => 'San Pedro',
                'descripcion' => 'Ceramista de Raqchi. Trabajo el barro como lo hacían mis abuelos, con arcilla de la zona y pigmentos naturales.',
                'historia' => "Aprendí a modelar el barro con mi padre cuando tenía diez años.\n\nEn Raqchi casi todas las familias hacían ollas y cántaros para el trueque. Hoy sigo haciendo cada pieza a mano y la quemo en horno de leña.",
                'galeria' => ['taller-4', 'taller-2', 'taller-6'],
                'eventos' => [
                    ['tipo' => 'feria', 'titulo' => 'Feria artesanal de Raqchi', 'descripcion' => 'Exhibición y venta de cerámica tradicional.', 'fecha_inicio' => now()->addDays(25)->setTime(9, 0), 'fecha_fin' => now()->addDays(26)->setTime(17, 0), 'lugar' => 'Plaza de Raqchi, San Pedro'],
                ],
                'productos' => [
                    ['nombre' => 'Vasija decorada de Raqchi', 'categoria' => 'ceramica', 'precio' => 70, 'stock' => 4, 'a_pedido' => false, 'fotos' => ['vasija-1', 'vasija-2'], 'materiales' => ['Arcilla', 'Pigmentos naturales'],
                        'tecnica' => 'Modelado a mano y quema en horno de leña', 'descripcion' => "Vasija mediana de 25 cm de alto.\nPintada a mano con diseños geométricos.",
                        'historia' => 'Los diseños en zigzag representan el río Vilcanota, que pasa junto a Raqchi.'],
                    ['nombre' => 'Juego de platos de barro', 'categoria' => 'ceramica', 'precio' => 120, 'stock' => 2, 'a_pedido' => false, 'fotos' => ['platos-1', 'platos-2'], 'materiales' => ['Arcilla'],
                        'tecnica' => 'Torno de pie y engobe', 'descripcion' => 'Juego de 6 platos hondos. Aptos para servir comida.',
                        'historia' => 'En las fiestas del pueblo se sirve la comida en platos de barro como estos.'],
                    ['nombre' => 'Cántaro pintado', 'categoria' => 'ceramica', 'precio' => 85, 'stock' => 0, 'a_pedido' => true, 'fotos' => ['cantaro-1', 'cantaro-2'], 'materiales' => ['Arcilla', 'Pigmentos naturales'],
                        'tecnica' => 'Modelado con rollos', 'descripcion' => 'Cántaro para chicha, de 30 cm. Se hace a pedido en unas dos semanas.',
                        'historia' => 'El cántaro guarda la chicha de jora que se comparte en las faenas comunales.'],
                    ['nombre' => 'Torito de Pucará', 'categoria' => 'ceramica', 'precio' => 55, 'stock' => 6, 'a_pedido' => false, 'fotos' => ['toro-1', 'toro-2'], 'materiales' => ['Arcilla'],
                        'tecnica' => 'Cerámica vidriada', 'descripcion' => 'Torito de 18 cm para el techo de la casa.',
                        'historia' => 'Se coloca en pareja sobre el techo para proteger el hogar y traer prosperidad.'],
                ],
            ],
            [
                'nombre' => 'Valentín Apaza Choque',
                'taller' => 'Taller de imaginería Apaza',
                'whatsapp' => '900000004',
                'punto' => 'Plazoleta de San Blas',
                'distrito' => 'Cusco',
                'descripcion' => 'Imaginero y tallador del barrio de San Blas. Hago Niños Manuelitos, retablos y máscaras de danza.',
                'historia' => "Mi maestro fue un imaginero de San Blas que me enseñó el oficio a los quince años.\n\nCada imagen lleva semanas: tallado, yeso, pintura y pan de oro.",
                'galeria' => ['taller-5', 'taller-1', 'taller-3'],
                'eventos' => [
                    ['tipo' => 'feria', 'titulo' => 'Santurantikuy', 'descripcion' => 'La gran feria navideña de imaginería del Cusco.', 'fecha_inicio' => '2026-12-24 08:00:00', 'fecha_fin' => '2026-12-24 20:00:00', 'lugar' => 'Plaza de Armas del Cusco'],
                    ['tipo' => 'taller', 'titulo' => 'Taller abierto de tallado', 'descripcion' => 'Visita guiada al proceso de tallado.', 'fecha_inicio' => now()->addDays(12)->setTime(10, 0), 'fecha_fin' => null, 'lugar' => 'Plazoleta de San Blas'],
                ],
                'productos' => [
                    ['nombre' => 'Niño Manuelito tallado', 'categoria' => 'retablos-imagineria', 'precio' => 180, 'stock' => 3, 'a_pedido' => false, 'fotos' => ['nino-1', 'nino-2'], 'materiales' => ['Cedro', 'Yeso', 'Pan de oro'],
                        'tecnica' => 'Imaginería cusqueña con pan de oro', 'descripcion' => 'Niño Manuelito de 30 cm con ropa pintada y ojos de vidrio.',
                        'historia' => 'El Niño Manuelito es la imagen más querida de la Navidad cusqueña; se vende cada 24 de diciembre en el Santurantikuy.'],
                    ['nombre' => 'Retablo de la Natividad', 'categoria' => 'retablos-imagineria', 'precio' => 240, 'stock' => 1, 'a_pedido' => true, 'fotos' => ['retablo-1', 'retablo-2'], 'materiales' => ['Madera', 'Yeso', 'Pigmentos naturales'],
                        'tecnica' => 'Retablo de dos pisos', 'descripcion' => 'Retablo de 40 cm con puertas que se abren.',
                        'historia' => 'Los retablos nacieron como altares portátiles que los arrieros llevaban en sus viajes.'],
                    ['nombre' => 'Máscara de danza tallada', 'categoria' => 'tallado-madera', 'precio' => 150, 'stock' => 2, 'a_pedido' => false, 'fotos' => ['mascara-1', 'mascara-2'], 'materiales' => ['Madera'],
                        'tecnica' => 'Tallado en madera de aliso', 'descripcion' => 'Máscara de qhapaq qolla, lista para usar o colgar.',
                        'historia' => 'Se usa en la fiesta de la Virgen del Carmen de Paucartambo.'],
                    ['nombre' => 'Cruz tallada en cedro', 'categoria' => 'tallado-madera', 'precio' => 90, 'stock' => 5, 'a_pedido' => false, 'fotos' => ['cruz-1', 'cruz-2'], 'materiales' => ['Cedro'],
                        'tecnica' => 'Tallado y calado', 'descripcion' => 'Cruz de 35 cm para pared.',
                        'historia' => 'Las cruces de mayo se visten y se llevan en procesión en la fiesta de las cruces.', 'estado' => 'borrador'],
                ],
            ],
            [
                'nombre' => 'Rosa Mamani Quispe',
                'taller' => 'Bisutería Wayta',
                'whatsapp' => '900000001',
                'punto' => 'Mercado artesanal de Chinchero',
                'distrito' => 'Chinchero',
                'descripcion' => 'Hago collares y aretes con semillas, plata y piedras de la zona.',
                'historia' => "Empecé a hacer bisutería para venderla los domingos en la feria de Chinchero.\n\nWayta quiere decir flor en quechua: cada pieza tiene una flor escondida.",
                'galeria' => ['taller-2', 'taller-4'],
                'eventos' => [],
                'productos' => [
                    ['nombre' => 'Collar de semillas Wayta', 'categoria' => 'bisuteria', 'precio' => 40, 'stock' => 8, 'a_pedido' => false, 'fotos' => ['collar-1', 'collar-2'], 'materiales' => ['Semillas'],
                        'tecnica' => 'Ensartado a mano', 'descripcion' => 'Collar de 45 cm con semillas de huayruro y colgante.',
                        'historia' => 'El huayruro se usa como amuleto de buena suerte en los Andes.'],
                    ['nombre' => 'Aretes de plata con colgantes', 'categoria' => 'bisuteria', 'precio' => 65, 'stock' => 4, 'a_pedido' => false, 'fotos' => ['aretes-1', 'aretes-2'], 'materiales' => ['Plata'],
                        'tecnica' => 'Filigrana de plata', 'descripcion' => 'Par de aretes livianos, 7 cm de largo.',
                        'historia' => 'Inspirados en los tupus, los prendedores que sujetaban la lliclla de las mujeres andinas.'],
                ],
            ],
        ];
    }
}
