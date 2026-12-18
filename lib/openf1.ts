/**
 * Complete OpenF1 API client — every endpoint from https://openf1.org/docs/#api-endpoints
 *
 * All helpers work on the server (calls api.openf1.org directly with optional
 * OAuth credentials) and in the browser (calls this site's /api/openf1 proxy).
 */

export const OPENF1_BASE = "https://api.openf1.org/v1";

export const OPENF1_ENDPOINTS = [
  "car_data",
  "championship_drivers",
  "championship_teams",
  "drivers",
  "intervals",
  "laps",
  "location",
  "meetings",
  "overtakes",
  "pit",
  "position",
  "race_control",
  "sessions",
  "session_result",
  "starting_grid",
  "stints",
  "team_radio",
  "weather",
] as const;

export type OpenF1Endpoint = (typeof OPENF1_ENDPOINTS)[number];

export type OpenF1Params = Record<
  string,
  string | number | boolean | null | undefined
>;

export type OpenF1FetchOptions = {
  /** Next.js fetch cache window in seconds. Defaults per endpoint. */
  revalidate?: number;
  signal?: AbortSignal;
};

/* ------------------------------------------------------------------ */
/* Response types                                                      */
/* ------------------------------------------------------------------ */

export type OpenF1CarData = {
  brake: number;
  date: string;
  driver_number: number;
  drs: number;
  meeting_key: number;
  n_gear: number;
  rpm: number;
  session_key: number;
  speed: number;
  throttle: number;
};

export type OpenF1ChampionshipDriver = {
  driver_number: number;
  meeting_key: number;
  points_current: number;
  points_start: number;
  position_current: number;
  position_start: number;
  session_key: number;
};

export type OpenF1ChampionshipTeam = {
  meeting_key: number;
  points_current: number;
  points_start: number;
  position_current: number;
  position_start: number;
  session_key: number;
  team_name: string;
};

export type OpenF1Driver = {
  broadcast_name: string;
  country_code?: string;
  driver_number: number;
  first_name: string;
  full_name: string;
  headshot_url?: string | null;
  last_name: string;
  meeting_key: number;
  name_acronym: string;
  session_key: number;
  team_colour: string;
  team_name: string;
};

export type OpenF1Interval = {
  date: string;
  driver_number: number;
  gap_to_leader: number | string | null;
  interval: number | string | null;
  meeting_key: number;
  session_key: number;
};

export type OpenF1Lap = {
  date_start: string | null;
  driver_number: number;
  duration_sector_1: number | null;
  duration_sector_2: number | null;
  duration_sector_3: number | null;
  i1_speed: number | null;
  i2_speed: number | null;
  is_pit_out_lap: boolean;
  lap_duration: number | null;
  lap_number: number;
  meeting_key: number;
  segments_sector_1: (number | null)[];
  segments_sector_2: (number | null)[];
  segments_sector_3: (number | null)[];
  session_key: number;
  st_speed: number | null;
};

export type OpenF1Location = {
  date: string;
  driver_number: number;
  meeting_key: number;
  session_key: number;
  x: number;
  y: number;
  z: number;
};

export type OpenF1Meeting = {
  circuit_key: number;
  circuit_info_url: string;
  circuit_image: string;
  circuit_short_name: string;
  circuit_type: string;
  country_code: string;
  country_flag: string;
  country_key: number;
  country_name: string;
  date_end: string;
  date_start: string;
  gmt_offset: string;
  is_cancelled: boolean;
  location: string;
  meeting_key: number;
  meeting_name: string;
  meeting_official_name: string;
  year: number;
};

export type OpenF1Overtake = {
  date: string;
  meeting_key: number;
  overtaken_driver_number: number;
  overtaking_driver_number: number;
  position: number;
  session_key: number;
};

export type OpenF1Pit = {
  date: string;
  driver_number: number;
  lane_duration: number | null;
  lap_number: number;
  meeting_key: number;
  pit_duration: number | null;
  session_key: number;
  stop_duration: number | null;
};

export type OpenF1Position = {
  date: string;
  driver_number: number;
  meeting_key: number;
  position: number;
  session_key: number;
};

export type OpenF1RaceControl = {
  category: string;
  date: string;
  driver_number: number | null;
  flag: string | null;
  lap_number: number | null;
  meeting_key: number;
  message: string;
  qualifying_phase: number | null;
  scope: string | null;
  sector: number | null;
  session_key: number;
};

export type OpenF1Session = {
  circuit_key: number;
  circuit_short_name: string;
  country_code: string;
  country_key: number;
  country_name: string;
  date_end: string;
  date_start: string;
  gmt_offset: string;
  is_cancelled: boolean;
  location: string;
  meeting_key: number;
  session_key: number;
  session_name: string;
  session_type: string;
  year: number;
};

export type OpenF1SessionResult = {
  dnf: boolean;
  dns: boolean;
  dsq: boolean;
  driver_number: number;
  duration: number | (number | null)[] | null;
  gap_to_leader:
    | number
    | string
    | (number | string | null)[]
    | null;
  number_of_laps: number;
  meeting_key: number;
  position: number;
  session_key: number;
};

export type OpenF1StartingGrid = {
  driver_number: number;
  lap_duration: number | null;
  meeting_key: number;
  position: number;
  session_key: number;
};

export type OpenF1Stint = {
  compound: string;
  driver_number: number;
  lap_end: number | null;
  lap_start: number;
  meeting_key: number;
  session_key: number;
  stint_number: number;
  tyre_age_at_start: number;
};

export type OpenF1TeamRadio = {
  date: string;
  driver_number: number;
  meeting_key: number;
  recording_url: string;
  session_key: number;
};

export type OpenF1Weather = {
  air_temperature: number;
  date: string;
  humidity: number;
  meeting_key: number;
  pressure: number;
  rainfall: number;
  session_key: number;
  track_temperature: number;
  wind_direction: number;
  wind_speed: number;
};

/* ------------------------------------------------------------------ */
/* Query + fetch                                                       */
/* ------------------------------------------------------------------ */

/** Serialises filter params, keeping OpenF1 comparison keys as-is
 *  (e.g. { "speed>=": 315 } → speed>=315, supports repeated values via arrays). */
export function buildOpenF1Query(
  params?: OpenF1Params | Record<string, string | number | boolean | null | undefined | (string | number)[]>,
): string {
  if (!params) return "";
  const parts: string[] = [];
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) continue;
    const values = Array.isArray(value) ? value : [value];
    for (const v of values) {
      if (v === undefined || v === null) continue;
      parts.push(
        `${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`,
      );
    }
  }
  return parts.length ? `?${parts.join("&")}` : "";
}

const isBrowser = typeof window !== "undefined";

function defaultRevalidate(endpoint: OpenF1Endpoint): number {
  switch (endpoint) {
    case "meetings":
    case "sessions":
    case "drivers":
    case "championship_drivers":
    case "championship_teams":
      return 300;
    default:
      return 15;
  }
}

export async function fetchOpenF1<T = unknown>(
  endpoint: OpenF1Endpoint,
  params?: OpenF1Params,
  opts: OpenF1FetchOptions = {},
): Promise<T> {
  const query = buildOpenF1Query(params);
  const base = isBrowser
    ? `/api/openf1/${endpoint}${query}`
    : `${OPENF1_BASE}/${endpoint}${query}`;

  const res = await fetch(base, {
    headers: isBrowser
      ? { Accept: "application/json" }
      : {
          Accept: "application/json",
          ...(process.env.OPENF1_ACCESS_TOKEN
            ? { Authorization: `Bearer ${process.env.OPENF1_ACCESS_TOKEN}` }
            : {}),
        },
    ...(isBrowser
      ? {}
      : { next: { revalidate: opts.revalidate ?? defaultRevalidate(endpoint) } }),
    signal: opts.signal,
  });

  if (!res.ok) {
    throw new Error(`OpenF1 ${endpoint} error ${res.status}`);
  }
  return (await res.json()) as T;
}

/* ------------------------------------------------------------------ */
/* Endpoint helpers                                                    */
/* ------------------------------------------------------------------ */

/** Car telemetry (~3.7 Hz). Filters: driver_number, session_key, meeting_key, speed>=, etc. */
export function getCarData(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1CarData[]>("car_data", params, opts);
}

/** Driver championship standings snapshot (beta, race sessions only). */
export function getChampionshipDrivers(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1ChampionshipDriver[]>(
    "championship_drivers",
    params,
    opts,
  );
}

/** Team championship standings snapshot (beta, race sessions only). */
export function getChampionshipTeams(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1ChampionshipTeam[]>(
    "championship_teams",
    params,
    opts,
  );
}

/** Driver details for a session. */
export function getDriversInfo(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1Driver[]>("drivers", params, opts);
}

/** Live intervals / gaps to leader (~4 s updates, races only). */
export function getIntervals(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Interval[]>("intervals", params, opts);
}

/** Lap times, sector durations and mini-sectors. */
export function getLaps(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Lap[]>("laps", params, opts);
}

/** Car positions on track (~3.7 Hz). */
export function getLocation(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Location[]>("location", params, opts);
}

/** Grand Prix / testing weekends. */
export function getMeetings(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Meeting[]>("meetings", params, opts);
}

/** Overtakes during races. */
export function getOvertakes(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Overtake[]>("overtakes", params, opts);
}

/** Pit lane and pit stop timings. */
export function getPit(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Pit[]>("pit", params, opts);
}

/** Position history for drivers. */
export function getPosition(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Position[]>("position", params, opts);
}

/** Race control messages, flags, safety car, session status. */
export function getRaceControl(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1RaceControl[]>("race_control", params, opts);
}

/** Sessions (practice, qualifying, sprint, race, ...). */
export function getSessions(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Session[]>("sessions", params, opts);
}

/** Classified results after a session. */
export function getSessionResult(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1SessionResult[]>("session_result", params, opts);
}

/** Starting grid for a race. */
export function getStartingGrid(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1StartingGrid[]>("starting_grid", params, opts);
}

/** Stints and tyre compounds. */
export function getStints(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Stint[]>("stints", params, opts);
}

/** Team radio clips. */
export function getTeamRadio(
  params?: OpenF1Params,
  opts?: OpenF1FetchOptions,
) {
  return fetchOpenF1<OpenF1TeamRadio[]>("team_radio", params, opts);
}

/** Track weather, updated every minute. */
export function getWeather(params?: OpenF1Params, opts?: OpenF1FetchOptions) {
  return fetchOpenF1<OpenF1Weather[]>("weather", params, opts);
}
