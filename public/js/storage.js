const STORAGE_KEY = 'mi_sensi_profiles_v1';
const MAX_PROFILES = 40;

export function loadProfiles() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function persistProfiles(list) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_PROFILES)));
    return true;
  } catch {
    return false;
  }
}

export function saveProfile(profile) {
  const existing = loadProfiles();
  const entry = {
    id: `prof_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    savedAt: new Date().toISOString(),
    ...profile
  };
  const updated = [entry, ...existing].slice(0, MAX_PROFILES);
  persistProfiles(updated);
  return { entry, profiles: updated };
}

export function deleteProfile(id) {
  const updated = loadProfiles().filter((p) => p.id !== id);
  persistProfiles(updated);
  return updated;
}

export function getProfileCounts(profiles = loadProfiles()) {
  const counts = {
    all: profiles.length,
    pvp: 0,
    competitivo: 0,
    br: 0,
    decla: 0
  };
  for (const p of profiles) {
    if (p && counts[p.mode] !== undefined) {
      counts[p.mode] += 1;
    }
  }
  return counts;
}
