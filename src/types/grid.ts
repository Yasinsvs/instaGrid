export type AspectRatioPreset =
  | 'portrait-4-5'       // 1080x1350 (Yeni Instagram Dikey Profil Standardı)
  | 'portrait-retina-4-5'// 2160x2700 (2X Ultra HD)
  | 'square-1-1'         // 1080x1080 (Klasik Kare)
  | 'square-retina-1-1'  // 2160x2160 (2X Klasik Kare)
  | 'story-reels-9-16'   // 1080x1920 (Tam Ekran Reels / Hikaye)
  | 'landscape-191-1'    // 1080x566 (Instagram Yatay Sinematik)
  | 'landscape-16-9'     // 1080x608 (16:9 Yatay)
  | 'hd-16-9'            // 1280x720 (HD 16:9)
  | 'fhd-16-9'           // 1920x1080 (Full HD 16:9)
  | 'youtube-banner-2560'// 2560x1440 (YouTube Kanal Bannerı - TV/Standart)
  | 'youtube-banner-2048'// 2048x1152 (YouTube Banner - Minimum)
  | 'youtube-banner-safe'// 1546x423 (YouTube Banner Güvenli Alan)
  | 'youtube-banner-desktop' // 2560x423 (YouTube Banner Masaüstü Şeridi)
  | 'youtube-profile-800'// 800x800 (YouTube Profil Resmi - Önerilen)
  | 'youtube-profile-98' // 98x98 (YouTube Profil Resmi - Minimum Gösterim)
  | 'landscape-4-3'      // 1440x1080 (4:3 Klasik Yatay)
  | 'portrait-3-4'       // 1080x1440 (3:4 Klasik Dikey)
  | 'landscape-3-2'      // 1620x1080 (3:2 Fotoğraf Yatay)
  | 'portrait-2-3'       // 1080x1620 (2:3 Fotoğraf Dikey)
  | 'ultrawide-21-9'     // 2560x1097 (21:9 Ultra Geniş Sinematik)
  | 'micro-120-1-1'      // 120x120 Mikro Kare
  | 'micro-120-150'      // 120x150 Mikro Dikey (4:5)
  | 'compact-240-1-1'    // 240x240 Küçük Önizleme Kare
  | 'mobile-320-1-1'     // 320x320 Mobil Kompakt
  | 'custom';            // Özel serbest ölçek

export type GridMode = 'feed-grid' | 'carousel-panorama';

export interface GridConfig {
  cols: number;
  rows: number;
  tileWidth: number; // e.g. 120, 150, 320, 1080, 2160, or custom
  tileHeight: number; // e.g. 120, 150, 1350, 1080, 1920, or custom
  aspectRatioPreset: AspectRatioPreset;
  lockAspectRatio: boolean;
  showSafeZone: boolean; // 1:1 safe zone indicator within 4:5 portrait
  profileGridStyle: 'vertical-4-5' | 'classic-square-1-1';
  mode: GridMode;
  fitMode: 'cover' | 'contain';
  backgroundColor: string;
  backgroundType: 'solid' | 'blur';
  zoom: number; // 0.5 to 3
  panX: number; // in percentage
  panY: number;
  rotation: number; // 0, 90, 180, 270
  flipH: boolean;
  flipV: boolean;
  exportFormat: 'image/png' | 'image/jpeg';
  exportQuality: number; // 0.95
}

export interface SlicedTile {
  id: string;
  row: number;
  col: number;
  uploadOrder: number;
  dataUrl: string;
  blob?: Blob;
  width: number;
  height: number;
  fileName: string;
}

export interface SampleArtwork {
  id: string;
  title: string;
  category: string;
  aspect: string;
  url: string;
  recommendedGrid: { cols: number; rows: number };
}

export type ColorCount = 1 | 2 | 3 | 4 | 5;

// Profile Picture (Avatar) Settings (Instagram & YouTube)
export interface ProfilePictureConfig {
  resolution: 98 | 120 | 150 | 320 | 800 | 1080 | number; // 98 (YT min), 120 (micro), 150 (compact), 320 (IG), 800 (YT), 1080 (Ultra HD)
  zoom: number;
  panX: number;
  panY: number;
  rotation: number;
  ringStyle: 'custom' | 'custom-5' | 'custom-3' | 'gradient' | 'white' | 'dark' | 'gold' | 'none';
  ringColorCount: ColorCount; // 1 | 2 | 3 | 4 | 5
  ringColors: string[]; // 1 to 5 distinct colors
  ringGradientMode: 'sharp' | 'smooth'; // Keskin ve belirgin veya akıcı geçiş
  ringThickness: number; // e.g. 4 to 28 px
  backgroundColor: string;
  backgroundType: 'solid' | 'blur';
  imageSrc: string;
}

// Instagram Highlight (Öne Çıkarılan Hikayeler Kapağı) Settings
export interface HighlightItem {
  id: string;
  title: string;
  iconName: string; // Lucide icon identifier
  customImageSrc?: string;
  bgColor: string;
  iconColor: string;
  bgType: 'solid' | 'gradient';
  gradientTo: string;
  ringEnabled?: boolean;
  ringColorCount?: ColorCount;
  ringColors?: string[]; // 1 to 5 colors for this specific highlight
  ringGradientMode?: 'sharp' | 'smooth';
  ringThickness?: number;
}

export interface HighlightConfig {
  format: 'story-9-16' | 'square-1-1'; // 1080x1920 (9:16 Hikaye) or 1080x1080 (1:1 Kare)
  activeItemIndex: number;
  ringEnabled: boolean;
  ringColorCount: ColorCount; // 1 | 2 | 3 | 4 | 5
  ringColors: string[]; // 1 to 5 distinct colors applied to highlights
  ringGradientMode: 'sharp' | 'smooth';
  ringThickness: number; // e.g. 4 to 24 px
  items: HighlightItem[];
}
