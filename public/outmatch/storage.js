// Bewaren in de browser. Lukt dat niet (privévenster), dan werkt het spel gewoon door.
const KEY = 'outmatch';
const START = { sound: true };

export function readSave() {
  try {
    return { ...START, ...JSON.parse(localStorage.getItem(KEY)) };
  } catch {
    return { ...START };
  }
}

export function patchSave(patch) {
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...readSave(), ...patch }));
  } catch {
    // niet bewaard
  }
}
