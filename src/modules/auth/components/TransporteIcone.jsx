import { Bike, Car, Footprints, ShoppingCart, Truck } from 'lucide-react';

const ICONES_TRANSPORTE = {
  Bicicleta: Bike,
  'A pé': Footprints,
  Carro: Car,
  Carroça: ShoppingCart,
  Moto: Bike,
};

/**
 * Ícone vetorial representativo do meio de transporte do coletor.
 */
export function TransporteIcone({ transporte, size = 16, className = '' }) {
  const Icone = ICONES_TRANSPORTE[transporte] || Truck;

  return (
    <Icone
      size={size}
      className={`vc-transporte-icone ${className}`.trim()}
      aria-hidden="true"
    />
  );
}
