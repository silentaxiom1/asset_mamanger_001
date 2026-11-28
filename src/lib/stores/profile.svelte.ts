interface Profile {
  name: string;
  email: string;
  role: string;
}

const STORAGE_KEY = 'it-profile-v1';
const defaults: Profile = {
  name: 'Admin User',
  email: 'admin@example.com',
  role: 'IT Administrator'
};

function load(): Profile {
  if (typeof window === 'undefined') return { ...defaults };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch {
    /* ignore */
  }
  return { ...defaults };
}

class ProfileStore {
  profile = $state<Profile>(load());

  save(patch: Partial<Profile>) {
    this.profile = { ...this.profile, ...patch };
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.profile));
      } catch {
        /* ignore */
      }
    }
  }
}

export const profile = new ProfileStore();