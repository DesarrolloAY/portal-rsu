<?php

namespace App\Modules\Core\Services;

/**
 * Arma el mensaje de pedido y el enlace https://wa.me/51{telefono}?text=...
 * El portal no cobra: pago y comprobante se acuerdan en el chat.
 */
class WhatsAppMensaje
{
    /**
     * @param  array<int, array{nombre: string, cantidad: int, precio_unitario: float, extra?: string|null}>  $lineas
     */
    public function pedido(string $codigo, string $emprendimiento, string $cliente, array $lineas, float $total, ?string $notas): string
    {
        $texto = "Hola, {$emprendimiento}. Soy {$cliente} y quiero hacer este pedido desde el Portal RSU de la Universidad Andina del Cusco:\n\n";
        $texto .= "*Pedido {$codigo}*\n";

        foreach ($lineas as $linea) {
            $subtotal = $linea['cantidad'] * $linea['precio_unitario'];
            $texto .= "- {$linea['cantidad']} x {$linea['nombre']}: " . $this->soles($subtotal) . "\n";
            if (! empty($linea['extra'])) {
                $texto .= "  ({$linea['extra']})\n";
            }
        }

        $texto .= "\n*Total referencial: " . $this->soles($total) . "*\n";

        if ($notas) {
            $texto .= "Notas: {$notas}\n";
        }

        $texto .= "\n¿Me confirma la disponibilidad, la forma de pago y la entrega? Gracias.";

        return $texto;
    }

    public function url(string $telefono, string $mensaje): string
    {
        $numero = preg_replace('/\D/', '', $telefono);
        if (strlen($numero) === 9) {
            $numero = '51' . $numero;
        }

        return 'https://wa.me/' . $numero . '?text=' . rawurlencode($mensaje);
    }

    private function soles(float $monto): string
    {
        return 'S/ ' . number_format($monto, 2, '.', ',');
    }
}
