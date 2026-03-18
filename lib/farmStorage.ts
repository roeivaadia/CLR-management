import { FarmField } from '@/types/farm';

const FARMS_KEY = 'coffee_farms';
const LEGACY_KEY = 'coffee_farm_profile';

function readRaw(): FarmField[] {
  try {
    const raw = localStorage.getItem(FARMS_KEY);
    return raw ? (JSON.parse(raw) as FarmField[]) : [];
  } catch {
    return [];
  }
}

function write(farms: FarmField[]): void {
  localStorage.setItem(FARMS_KEY, JSON.stringify(farms));
}

/** Migrate old single-profile key into the new array format once. */
function migrateIfNeeded(): void {
  try {
    const legacy = localStorage.getItem(LEGACY_KEY);
    if (!legacy) return;

    const p = JSON.parse(legacy) as {
      farmerName: string;
      fieldName: string;
      lat: string;
      lon: string;
      fieldSize: string;
    };

    const migrated: FarmField = {
      id: 'legacy_' + Date.now().toString(),
      farmerName: p.farmerName,
      fieldName: p.fieldName,
      lat: Number(p.lat),
      lon: Number(p.lon),
      fieldSize: Number(p.fieldSize),
    };

    const existing = readRaw();
    const alreadyMigrated = existing.some(
      (f) => f.farmerName === migrated.farmerName && f.fieldName === migrated.fieldName,
    );

    if (!alreadyMigrated) {
      write([...existing, migrated]);
    }

    localStorage.removeItem(LEGACY_KEY);
  } catch {
    // ignore migration errors — don't break the app
  }
}

export function loadFarms(): FarmField[] {
  migrateIfNeeded();
  return readRaw();
}

export function addFarm(data: Omit<FarmField, 'id'>): FarmField {
  const farm: FarmField = { ...data, id: Date.now().toString() };
  const farms = loadFarms();
  write([...farms, farm]);
  return farm;
}

export function deleteFarm(id: string): FarmField[] {
  const updated = loadFarms().filter((f) => f.id !== id);
  write(updated);
  return updated;
}
