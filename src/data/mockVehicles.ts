export interface Vehicle {
  id: string;
  brand: string;
  model: string;
  year_model: string;
  km: number;
  transmission: string;
  fuel: string;
  price: number;
  promo_price?: number;
  badge?: string;
  description: string;
  image_url: string;
  is_featured: boolean;
}

const makeCarThumb = (brand: string, title: string, accent = '#F97316') => {
  const ns = 'http://' + 'www.w3.org/2000/svg';
  const svg = `<svg xmlns="${ns}" width="800" height="450" viewBox="0 0 800 450">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#1E2430"/>
        <stop offset="100%" stop-color="#0B0D12"/>
      </linearGradient>
    </defs>
    <rect width="800" height="450" fill="url(#bg)"/>
    <circle cx="620" cy="110" r="180" fill="${accent}" fill-opacity="0.12"/>
    <path d="M160 285 L225 215 Q250 195 290 195 L485 195 Q525 195 555 220 L635 245 Q665 255 665 285 L665 310 L145 310 L145 295 Q145 285 160 285 Z" fill="#2B3344" stroke="#64748B" stroke-width="3"/>
    <path d="M255 208 L295 208 L295 245 L220 245 Z" fill="#0F172A"/>
    <path d="M312 208 L475 208 L525 245 L312 245 Z" fill="#0F172A"/>
    <circle cx="245" cy="312" r="44" fill="#090B0E" stroke="#94A3B8" stroke-width="6"/>
    <circle cx="245" cy="312" r="18" fill="${accent}"/>
    <circle cx="565" cy="312" r="44" fill="#090B0E" stroke="#94A3B8" stroke-width="6"/>
    <circle cx="565" cy="312" r="18" fill="${accent}"/>
    <text x="48" y="78" fill="#94A3B8" font-family="Arial, sans-serif" font-size="18" font-weight="bold" letter-spacing="3">${brand.toUpperCase()}</text>
    <text x="48" y="114" fill="#F8FAFC" font-family="Arial, sans-serif" font-size="28" font-weight="bold">${title}</text>
  </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
};

export const INITIAL_VEHICLES: Vehicle[] = [
  {
    id: '1',
    brand: 'Toyota',
    model: 'Corolla Altis Hybrid Premium 1.8',
    year_model: '2023/2024',
    km: 18500,
    transmission: 'CVT',
    fuel: 'Híbrido',
    price: 158900,
    promo_price: 152900,
    badge: 'Único Dono',
    description: 'Teto solar, pacote Toyota Safety Sense, interior caramelo e revisões na concessionária.',
    image_url: makeCarThumb('Toyota', 'Corolla Altis Hybrid 1.8'),
    is_featured: true,
  },
  {
    id: '2',
    brand: 'Jeep',
    model: 'Compass Limited T270 1.3 Turbo',
    year_model: '2022/2023',
    km: 34200,
    transmission: 'Automático',
    fuel: 'Flex',
    price: 144900,
    badge: 'Laudo Aprovado',
    description: 'Painel digital TFT 10.25", bancos em couro, alerta de ponto cego e rodas aro 19.',
    image_url: makeCarThumb('Jeep', 'Compass Limited T270'),
    is_featured: true,
  },
  {
    id: '3',
    brand: 'Volkswagen',
    model: 'Nivus Highline 200 TSI',
    year_model: '2023/2023',
    km: 21000,
    transmission: 'Automático',
    fuel: 'Flex',
    price: 118500,
    promo_price: 113900,
    badge: 'Oferta da Semana',
    description: 'Multimídia VW Play, piloto automático adaptativo (ACC), frenagem autônoma e chave presencial.',
    image_url: makeCarThumb('Volkswagen', 'Nivus Highline 200 TSI'),
    is_featured: true,
  },
  {
    id: '4',
    brand: 'Chevrolet',
    model: 'S10 High Country 2.8 Turbo Diesel 4x4',
    year_model: '2022/2022',
    km: 49800,
    transmission: 'Automático',
    fuel: 'Diesel',
    price: 219900,
    badge: '4x4 Diesel',
    description: 'Tração 4x4 com reduzida, capota marítima exclusiva, santantônio integrado e Wi-Fi nativo.',
    image_url: makeCarThumb('Chevrolet', 'S10 High Country 4x4'),
    is_featured: true,
  },
  {
    id: '5',
    brand: 'Honda',
    model: 'Civic Touring 1.5 Turbo',
    year_model: '2021/2021',
    km: 39000,
    transmission: 'CVT',
    fuel: 'Gasolina',
    price: 139900,
    badge: 'Impecável',
    description: 'Motor 173cv, sistema LaneWatch, som premium com 10 alto-falantes e faróis Full LED.',
    image_url: makeCarThumb('Honda', 'Civic Touring 1.5 Turbo'),
    is_featured: false,
  },
  {
    id: '6',
    brand: 'Hyundai',
    model: 'Creta Ultimate 2.0 Flex',
    year_model: '2023/2024',
    km: 14500,
    transmission: 'Automático',
    fuel: 'Flex',
    price: 149500,
    promo_price: 144900,
    badge: 'Baixa KM',
    description: 'Câmera 360°, teto solar panorâmico, banco ventilado e garantia de fábrica ativa.',
    image_url: makeCarThumb('Hyundai', 'Creta Ultimate 2.0'),
    is_featured: false,
  }
];

export const formatBRL = (val: number) =>
  val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

export const formatKM = (val: number) =>
  val === 0 ? '0 km (Zero)' : `${val.toLocaleString('pt-BR')} km`;
