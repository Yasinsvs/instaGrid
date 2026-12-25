import { SampleArtwork } from '../types/grid';

export const SAMPLE_ARTWORKS: SampleArtwork[] = [
  {
    id: 'editorial-fashion',
    title: 'Modern Estetik & Moda Portresi',
    category: 'Moda & Portre',
    aspect: '3:4 Dikey',
    url: '/src/assets/images/sample_editorial_fashion_1794115782836.jpg',
    recommendedGrid: { cols: 3, rows: 3 }, // 3x3 classic poster
  },
  {
    id: 'urban-architecture',
    title: 'Geometrik Mimari & Gölgeler',
    category: 'Mimarlık & Şehir',
    aspect: '4:3 Yatay',
    url: '/src/assets/images/sample_urban_architecture_1794115783813.jpg',
    recommendedGrid: { cols: 3, rows: 2 }, // 3x2 banner
  },
  {
    id: 'cyberpunk-neon',
    title: 'Neon Gece & Fütüristik Sokak',
    category: 'Sinematik & Gece',
    aspect: '16:9 Sinematik',
    url: '/src/assets/images/sample_cyberpunk_neon_1794115783971.jpg',
    recommendedGrid: { cols: 3, rows: 1 }, // 3x1 panorama banner
  },
];
