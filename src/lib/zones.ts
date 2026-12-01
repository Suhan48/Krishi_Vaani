/**
 * Zone → compass direction mapping used across the app.
 * The farm is laid out as a compass cross:
 *   North band (top), East band (right), South band (bottom), West band (left),
 *   with the farm hub in the centre.
 */

export const ZONE_DIRECTIONS: Record<string, string> = {
  'Zone A': 'North',
  'Zone B': 'East',
  'Zone C': 'South',
  'Zone D': 'West',
};

/** Normalises a zone value that is either 'Zone B' or just 'B'. */
const zoneKey = (zone: string): string =>
  zone.startsWith('Zone') ? zone : `Zone ${zone}`;

export const zoneDirection = (zone: string): string =>
  ZONE_DIRECTIONS[zoneKey(zone)] ?? zoneKey(zone);

/** e.g. 'Zone B' → 'Zone B · East', 'B' → 'Zone B · East' */
export const zoneLabel = (zone: string): string => {
  const key = zoneKey(zone);
  const dir = ZONE_DIRECTIONS[key];
  return dir ? `${key} · ${dir}` : key;
};

export type SubZoneRole = 'edge' | 'central' | 'core';

export interface SubZone {
  name: string;
  role: SubZoneRole;
  /** Position inside the zoomed zone tile (percentages of the tile). */
  x: number;
  y: number;
}

/**
 * The 4 sub-zones of each main zone, positioned in a 2x2 grid:
 *   top-left / top-right
 *   bottom-left / bottom-right  ← the sensor node (core)
 * so each sub-zone sits on the side of the farm its name points to
 * (e.g. North-West of the North zone is on the west/left edge).
 */
export const subZonesFor = (zone: string): SubZone[] => {
  const dir = zoneDirection(zone);
  const L = 2, R = 51, T = 2, B = 51;
  const byDirection: Record<string, [string, SubZoneRole, number, number][]> = {
    North: [
      ['North-West', 'edge', L, T],
      ['North-East', 'edge', R, T],
      ['North-Central', 'central', L, B],
      ['North Core', 'core', R, B],
    ],
    East: [
      ['North-East', 'edge', L, T],
      ['East-Central', 'central', R, T],
      ['South-East', 'edge', L, B],
      ['East Core', 'core', R, B],
    ],
    South: [
      ['South-West', 'edge', L, T],
      ['South-East', 'edge', R, T],
      ['South-Central', 'central', L, B],
      ['South Core', 'core', R, B],
    ],
    West: [
      ['North-West', 'edge', L, T],
      ['West-Central', 'central', R, T],
      ['South-West', 'edge', L, B],
      ['West Core', 'core', R, B],
    ],
  };
  return (byDirection[dir] ?? []).map(([name, role, x, y]) => ({ name, role, x, y }));
};

export type ZoneState = 'NORMAL' | 'MONITORING' | 'PEST_DETECTED';

/**
 * Derives a sub-zone's state from the parent zone sensor's state.
 * A pest detection originates at the core (where the sensor sits) and shows
 * early spread in the central sub-zone; monitoring shows at the core and
 * central; a normal zone is normal everywhere.
 */
export const subZoneState = (parent: ZoneState, role: SubZoneRole): ZoneState => {
  if (parent === 'PEST_DETECTED') {
    if (role === 'core') return 'PEST_DETECTED';
    if (role === 'central') return 'MONITORING';
    return 'NORMAL';
  }
  if (parent === 'MONITORING') {
    return role === 'core' || role === 'central' ? 'MONITORING' : 'NORMAL';
  }
  return 'NORMAL';
};

export const ZONE_ORDER = ['Zone A', 'Zone B', 'Zone C', 'Zone D'];
