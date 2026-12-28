export interface AppEvent {
  id: string;
  title: string;
  genre: string | null;
  price_from: number | null;
  venue_name: string | null;
  venue_id?: string | null;
  lat: number | null;
  lng: number | null;
  starts_at: string;
  ends_at: string | null;
  live_now: boolean;
  description?: string | null;
  address?: string | null;
  city?: string | null;
  noise_level?: string | null;
  is_favorite?: boolean;
  favorite_id?: string | null;
  distance_km?: number | null;
  images?: string[] | null;
  external_url?: string | null;
  /**
   * Confianza multi-fuente (aditivo, Fase 2 · diferenciación):
   *   · `sources_count` — nº de fuentes independientes que confirman el evento
   *     (1 = una sola fuente; ≥2 = verificado en varias).
   *   · `last_verified_at` — ISO de la última confirmación por una fuente.
   * Ambos opcionales para no romper clientes antiguos ni los tests de contrato.
   */
  sources_count?: number | null;
  last_verified_at?: string | null;
  /**
   * Puntuación de fiabilidad de la fuente (0-100) que confirmó este evento.
   * Cuanto mayor, más prioridad tiene en el desempate del dedupe multi-fuente.
   * Opcional: no rompe clientes antiguos.
   */
  source_reliability?: number | null;
  /** Artistas vinculados al evento (tabla `event_artists`, solo en detalle). */
  artists?: Artist[] | null;
}

export type TimeRange = 'now' | 'tonight';

export type Genre = '' | 'jazz' | 'rock' | 'indie' | 'electronic' | 'pop';

export interface FetchEventsParams {
  lat: number;
  lng: number;
  radiusKm: number;
  timeRange: TimeRange;
  genre?: Genre | null;
}

export interface AddFavoriteBody {
  eventinstanceid: string;
}

export interface AddFavoriteResponse {
  id: string;
}

export interface AddArtistFollowBody {
  /** Nombre del artista (texto). Se mantiene por retrocompatibilidad. */
  artist_name?: string;
  /** ID canónico del artista (nuevo modelo). Preferido sobre artist_name. */
  artist_id?: string;
}

/**
 * Artista: entidad canónica de primera clase.
 */
export interface Artist {
  id: string;
  name: string;
  normalized_name: string;
  image_url?: string | null;
  bio?: string | null;
  genres?: string[] | null;
  event_count?: number;
  created_at?: string;
  updated_at?: string;
}

export interface ArtistLink extends Artist {
  /** Rol del artista en este evento concreto. */
  role: 'headliner' | 'support' | 'guest';
  /** Posición de orden dentro del evento. */
  order?: number | null;
}

/**
 * Vínculo evento <-> artista (relación N:M).
 */
export interface EventArtist {
  event_id: string;
  artist_id: string;
  role?: 'headliner' | 'support' | 'guest' | null;
  order?: number | null;
  artist?: Artist | null;
}

/**
 * Sala / recinto: entidad canónica de primera clase.
 */
export interface Venue {
  id: string;
  name: string;
  normalized_name?: string | null;
  city?: string | null;
  address?: string | null;
  lat?: number | null;
  lng?: number | null;
  image_url?: string | null;
  external_url?: string | null;
  description?: string | null;
  source?: string | null;
  event_count?: number;
}

/**
 * Resultado de búsqueda de artistas.
 */
export interface ArtistSearchResult {
  artists: Artist[];
  total: number;
}

/**
 * Resultado de búsqueda de salas.
 */
export interface VenueSearchResult {
  venues: Venue[];
  total: number;
}

/**
 * Resultado de búsqueda unificada (artistas + salas + eventos).
 * Se usa para la hoja de sugerencias inteligente mientras se escribe.
 */
export interface UnifiedSearchResult {
  artists: Artist[];
  venues: Venue[];
  events: AppEvent[];
  total: number;
}

/**
 * Follow de artista (Fase B · retención).
 * El modelo canónico vincula por `artist_id` (FK a artists) manteniendo
 * `artist_name` / `normalized_name` como fallback durante la transición.
 */
export interface ArtistFollow {
  id: string;
  user_id: string;
  artist_id: string | null;
  artist_name: string;
  normalized_name: string;
  artist?: Artist | null;
  created_at: string;
}

/**
 * Normalización de nombres de artista: lower, sin acentos, sin artículo
 * inicial «the», espacios colapsados. Clave de unicidad en `artist_follows`
 * y de matching difuso contra títulos. Pura → testeable.
 */
export function normalizeArtistName(name: string): string {
  return name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // diacríticos
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/^(the|el|la|los|las)\s+/, '');
}

/**
 * Estadísticas del perfil de usuario para el header rediseñado.
 * Se calculan en el cliente a partir de hooks existentes + query de stats.
 */
export interface ProfileStats {
  totalEvents: number;       // eventos totales en feed (para contexto)
  favoriteEvents: number;    // eventos guardados (favoritos)
  followedVenues: number;    // salas seguidas (venue_follows)
  followedArtists: number;   // artistas seguidos (artist_follows)
  recentlyViewed: number;    // eventos vistos recientemente
}