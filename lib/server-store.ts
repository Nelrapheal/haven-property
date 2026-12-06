import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {
  SEED_AGENT_PROFILE,
  SEED_ENQUIRIES,
  SEED_INSPECTIONS,
  SEED_LOCATIONS,
  SEED_PROPERTIES,
} from './seed-data';
import {
  AgentProfile,
  Enquiry,
  InspectionRequest,
  LocationArea,
  Property,
} from './types';

export interface DatabaseState {
  properties: Property[];
  locations: LocationArea[];
  agentProfile: AgentProfile;
  enquiries: Enquiry[];
  inspections: InspectionRequest[];
  adminPasswordHash?: string | null;
}

const BUNDLED_STORE_PATH = path.resolve(process.cwd(), 'data', 'haven-store.json');
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join('/tmp', 'haven-property-data')
  : path.resolve(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'haven-store.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

declare global {
  var _havenWriteLock: Promise<void> | undefined;
}

function createInitialState(): DatabaseState {
  return {
    properties: structuredClone(SEED_PROPERTIES),
    locations: structuredClone(SEED_LOCATIONS),
    agentProfile: structuredClone(SEED_AGENT_PROFILE),
    enquiries: structuredClone(SEED_ENQUIRIES),
    inspections: structuredClone(SEED_INSPECTIONS),
    adminPasswordHash: null,
  };
}

function normalizeState(parsed: Partial<DatabaseState>): DatabaseState {
  const fallback = createInitialState();
  return {
    properties: Array.isArray(parsed.properties) ? parsed.properties : fallback.properties,
    locations: Array.isArray(parsed.locations) ? parsed.locations : fallback.locations,
    agentProfile: parsed.agentProfile ? parsed.agentProfile : fallback.agentProfile,
    enquiries: Array.isArray(parsed.enquiries) ? parsed.enquiries : fallback.enquiries,
    inspections: Array.isArray(parsed.inspections) ? parsed.inspections : fallback.inspections,
    adminPasswordHash: parsed.adminPasswordHash ?? null,
  };
}

async function ensureStoreDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

export async function readStore(): Promise<DatabaseState> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    return normalizeState(JSON.parse(raw) as Partial<DatabaseState>);
  } catch (err: unknown) {
    const code = (err as { code?: string })?.code;
    if (code !== 'ENOENT') {
      throw err;
    }

    let initial = createInitialState();
    if (IS_VERCEL) {
      try {
        const bundledRaw = await fs.readFile(BUNDLED_STORE_PATH, 'utf8');
        initial = normalizeState(JSON.parse(bundledRaw) as Partial<DatabaseState>);
      } catch {
        // No bundled JSON snapshot; use seed data
      }
    }

    try {
      await writeStore(initial);
    } catch {
      // If filesystem is read-only, continue safely with seeded state
    }
    return initial;
  }
}

export async function writeStore(state: DatabaseState): Promise<void> {
  await ensureStoreDir();
  const tempPath = path.join(DATA_DIR, `haven-store.${crypto.randomUUID()}.tmp`);
  await fs.writeFile(tempPath, JSON.stringify(state, null, 2), 'utf8');
  await fs.rename(tempPath, STORE_PATH);
}

export async function mutateStore<T>(
  mutator: (state: DatabaseState) => Promise<{ state: DatabaseState; result: T }> | { state: DatabaseState; result: T }
): Promise<T> {
  const prev = global._havenWriteLock ?? Promise.resolve();
  let resolveNext!: () => void;
  global._havenWriteLock = new Promise<void>((res) => {
    resolveNext = res;
  });

  try {
    await prev;
    const current = await readStore();
    const { state, result } = await mutator(current);
    await writeStore(state);
    return result;
  } finally {
    resolveNext();
  }
}
