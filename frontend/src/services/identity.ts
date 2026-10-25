import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, linkWithPopup, onAuthStateChanged, signInAnonymously, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc, getFirestore, setDoc } from 'firebase/firestore';

export type Identity = { uid: string; name: string; email?: string; guest: boolean; local: boolean };
export type Interests = { fields: string[]; topics: string[]; completed: boolean };
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};
export const authConfigured = Object.values(firebaseConfig).every(value => typeof value === 'string' && value.length > 0);
const app = authConfigured ? initializeApp(firebaseConfig) : null;
const auth = app ? getAuth(app) : null;
const db = app ? getFirestore(app) : null;
const guestKey = 'feedforward.demoGuest';
const profileKey = (uid: string) => `feedforward.interests.${uid}`;

function identity(user: User): Identity {
  return { uid: user.uid, name: user.displayName || (user.isAnonymous ? 'Guest learner' : 'Learner'), email: user.email || undefined, guest: user.isAnonymous, local: false };
}
function localGuest(): Identity | null {
  const uid = localStorage.getItem(guestKey);
  return uid ? { uid, name: 'Guest learner', guest: true, local: true } : null;
}
export function watchIdentity(onChange: (value: Identity | null) => void): () => void {
  if (auth) return onAuthStateChanged(auth, user => onChange(user ? identity(user) : null));
  onChange(localGuest());
  return () => {};
}
export async function enterGuest(): Promise<Identity> {
  if (auth) return identity((await signInAnonymously(auth)).user);
  const uid = localStorage.getItem(guestKey) || `guest-${crypto.randomUUID()}`;
  localStorage.setItem(guestKey, uid);
  return { uid, name: 'Guest learner', guest: true, local: true };
}
export async function enterGoogle(): Promise<Identity> {
  if (!auth) throw new Error('Google sign-in needs the Firebase web configuration. Ask your team to configure it first.');
  const provider = new GoogleAuthProvider();
  const current = auth.currentUser;
  if (current?.isAnonymous) {
    try { return identity((await linkWithPopup(current, provider)).user); }
    catch (error) {
      if ((error as { code?: string }).code !== 'auth/credential-already-in-use') throw error;
    }
  }
  return identity((await signInWithPopup(auth, provider)).user);
}
export async function leaveAccount(): Promise<void> {
  if (auth) await signOut(auth);
  localStorage.removeItem(guestKey);
}
export async function loadInterests(uid: string): Promise<Interests> {
  const saved = localStorage.getItem(profileKey(uid));
  let local: Interests = { fields: [], topics: [], completed: false };
  try { if (saved) {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed.fields) && Array.isArray(parsed.topics)) local = { fields: parsed.fields, topics: parsed.topics, completed: parsed.completed === true };
  }} catch { /* Ignore a malformed browser cache. */ }
  if (!db || uid.startsWith('guest-')) return local;
  try {
    const snapshot = await getDoc(doc(db, 'learner_profiles', uid));
    const data = snapshot.data();
    if (data && Array.isArray(data.fields) && Array.isArray(data.topics)) {
      const profile = { fields: data.fields as string[], topics: data.topics as string[], completed: data.completed === true };
      localStorage.setItem(profileKey(uid), JSON.stringify(profile));
      return profile;
    }
  } catch { /* Device copy remains available if Firestore is not enabled. */ }
  return local;
}
export async function saveInterests(user: Identity, profile: Interests): Promise<'cloud' | 'device'> {
  localStorage.setItem(profileKey(user.uid), JSON.stringify(profile));
  if (!db || user.local) return 'device';
  try {
    await setDoc(doc(db, 'learner_profiles', user.uid), profile);
    return 'cloud';
  } catch { return 'device'; }
}
