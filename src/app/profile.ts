import { live } from '@/vetcore/live';

/** Rupees; null when the vet does not offer it. */
export type Fees = Record<'tele' | 'visit' | 'retainer', number | null>;
/** The part of the profile a vet may change, the same as in the app. The rest is changed by the vet desk. */
export interface Profile {
  photo: string;
  about: string;
  languages: string[];
  clinic: string;
  address: string;
  fees: Fees;
}
export const PROFILE_KEY = 'farmx-vet-profile';
export const profile = live<Profile, Profile>(
  PROFILE_KEY,
  () => ({
    photo: '',
    about: 'I help broiler, layer and breeder farms with disease control, vaccination plans and better shed management.',
    languages: ['Telugu', 'English', 'Hindi'],
    clinic: 'Sample Poultry Clinic',
    address: 'West Godavari, Andhra Pradesh',
    fees: { tele: 299, visit: 1200, retainer: 25000 },
  }),
  (s) => s,
  (s, saved) => Object.assign(s, saved),
);
