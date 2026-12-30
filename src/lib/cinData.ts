import type { SampleIdentifier } from '../types/identifier';

/**
 * Earliest valid year of incorporation for Indian companies.
 * 1850 corresponds to India's first Joint Stock Companies Act (Act XLIII of 1850),
 * which introduced formal corporate registration prior to the Companies Acts of 1857, 1956, and 2013.
 */
export const MIN_INCORPORATION_YEAR = 1850;

export const CIN_EXPECTED_LENGTH = 21;
export const LLPIN_MIN_LENGTH = 7;
export const LLPIN_MAX_LENGTH = 8;

export interface ListingStatusEntry {
  label: string;
  description: string;
}

export const LISTING_STATUS_MAP: Record<string, ListingStatusEntry> = {
  L: {
    label: 'Listed',
    description: 'Listed on a recognized Indian stock exchange (e.g., NSE / BSE).',
  },
  U: {
    label: 'Unlisted',
    description: 'Not listed on any recognized stock exchange.',
  },
};

export interface StateUtEntry {
  name: string;
  note?: string;
}

/**
 * Complete lookup map of Indian State and Union Territory codes used in MCA CINs.
 * Includes legacy and alternate codes accepted in historical and transitional filings:
 * - CG / CT (Chhattisgarh)
 * - OD / OR (Odisha)
 * - TS / TG (Telangana)
 * - UT / UR (Uttarakhand / Uttaranchal)
 * - DN / DD (Dadra and Nagar Haveli / Daman and Diu — merged UT as of 2020)
 */
export const STATE_UT_MAP: Record<string, StateUtEntry> = {
  AN: { name: 'Andaman and Nicobar Islands' },
  AP: { name: 'Andhra Pradesh' },
  AR: { name: 'Arunachal Pradesh' },
  AS: { name: 'Assam' },
  BR: { name: 'Bihar' },
  CH: { name: 'Chandigarh' },
  CT: {
    name: 'Chhattisgarh',
    note: 'Primary MCA code; legacy filings may also use CG.',
  },
  CG: {
    name: 'Chhattisgarh (Alternate / Legacy Code)',
    note: 'Alternate/legacy code for Chhattisgarh; primary MCA code is CT.',
  },
  DD: {
    name: 'Daman and Diu',
    note: 'Pre-merger UT code; merged with Dadra and Nagar Haveli (DN) in 2020.',
  },
  DL: { name: 'Delhi' },
  DN: {
    name: 'Dadra and Nagar Haveli',
    note: 'Pre-merger UT code; merged with Daman and Diu (DD) in 2020.',
  },
  GA: { name: 'Goa' },
  GJ: { name: 'Gujarat' },
  HP: { name: 'Himachal Pradesh' },
  HR: { name: 'Haryana' },
  JH: { name: 'Jharkhand' },
  JK: { name: 'Jammu and Kashmir' },
  KA: { name: 'Karnataka' },
  KL: { name: 'Kerala' },
  LA: { name: 'Ladakh' },
  LD: { name: 'Lakshadweep' },
  MH: { name: 'Maharashtra' },
  ML: { name: 'Meghalaya' },
  MN: { name: 'Manipur' },
  MP: { name: 'Madhya Pradesh' },
  MZ: { name: 'Mizoram' },
  NL: { name: 'Nagaland' },
  OR: {
    name: 'Odisha',
    note: 'Primary MCA code (Orissa); alternate code OD also appears in filings.',
  },
  OD: {
    name: 'Odisha (Alternate Code)',
    note: 'Alternate code for Odisha; primary MCA code is OR.',
  },
  PB: { name: 'Punjab' },
  PY: { name: 'Puducherry' },
  RJ: { name: 'Rajasthan' },
  SK: { name: 'Sikkim' },
  TG: {
    name: 'Telangana',
    note: 'Primary MCA code; transitional/legacy filings may use TS.',
  },
  TS: {
    name: 'Telangana (Alternate / Legacy Code)',
    note: 'Transitional/legacy code for Telangana; primary MCA code is TG.',
  },
  TN: { name: 'Tamil Nadu' },
  TR: { name: 'Tripura' },
  UP: { name: 'Uttar Pradesh' },
  UR: {
    name: 'Uttarakhand',
    note: 'Primary MCA code; older Uttaranchal filings may use UT.',
  },
  UT: {
    name: 'Uttarakhand (Legacy Code)',
    note: 'Legacy Uttaranchal code; primary MCA code is UR.',
  },
  WB: { name: 'West Bengal' },
};

export interface CompanyTypeEntry {
  name: string;
  description: string;
}

export const COMPANY_TYPE_MAP: Record<string, CompanyTypeEntry> = {
  PLC: {
    name: 'Public Limited Company',
    description: 'Company limited by shares that may offer shares to the public.',
  },
  PTC: {
    name: 'Private Limited Company',
    description: 'Privately held company with restricted share transfer.',
  },
  OPC: {
    name: 'One Person Company',
    description: 'Private company incorporated with a single shareholder/member.',
  },
  GOI: {
    name: 'Government of India Company',
    description: 'Company owned or controlled by the Central Government.',
  },
  SGC: {
    name: 'State Government Company',
    description: 'Company owned or controlled by a State Government.',
  },
  NPL: {
    name: 'Not-for-Profit (Section 8) Company',
    description: 'Licensed non-profit entity promoting charity, art, science, or commerce.',
  },
  FLC: {
    name: 'Foreign Company',
    description: 'Company incorporated outside India with a place of business in India.',
  },
  FTC: {
    name: 'Subsidiary of Foreign Company',
    description: 'Indian subsidiary incorporated by a foreign parent company.',
  },
  ULL: {
    name: 'Unlimited Public Company',
    description: 'Public company without limited liability of its members.',
  },
  ULT: {
    name: 'Unlimited Private Company',
    description: 'Private company without limited liability of its members.',
  },
  GAP: {
    name: 'Guarantee and Association Company (Public)',
    description: 'Public company limited by guarantee and association.',
  },
  GAT: {
    name: 'Guarantee and Association Company (Private)',
    description: 'Private company limited by guarantee and association.',
  },
};

export const COMPANY_TYPE_CODES = Object.keys(COMPANY_TYPE_MAP);

export const SAMPLE_IDENTIFIERS: SampleIdentifier[] = [
  {
    id: 'listed-cin',
    label: 'Valid Listed CIN',
    value: 'L17110MH1973PLC019786',
    variant: 'valid',
  },
  {
    id: 'unlisted-cin',
    label: 'Valid Unlisted CIN',
    value: 'U72900KA2015PTC082345',
    variant: 'valid',
  },
  {
    id: 'valid-llpin',
    label: 'Valid LLPIN',
    value: 'AAA-1234',
    variant: 'valid',
  },
  {
    id: 'wrong-state',
    label: 'Wrong State Code',
    value: 'L17110ZZ1973PLC019786',
    variant: 'invalid',
  },
];
