// Zone → compass direction mapping (mirrors the frontend src/lib/zones.ts)

export const ZONE_DIRECTIONS = {
  'Zone A': 'North',
  'Zone B': 'East',
  'Zone C': 'South',
  'Zone D': 'West',
};

/** 'Zone B' → 'Zone B · East' (unknown zones pass through unchanged) */
export const zoneLabel = (zone) =>
  ZONE_DIRECTIONS[zone] ? `${zone} · ${ZONE_DIRECTIONS[zone]}` : zone;
