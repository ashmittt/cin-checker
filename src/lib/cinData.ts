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
  MH: {
    name: 'Maharashtra',
    note: 'Identifies the state only, not the specific city or Registrar of Companies office (e.g., Mumbai or Pune).',
  },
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
  TN: {
    name: 'Tamil Nadu',
    note: 'Identifies the state only, not the specific city or Registrar of Companies office (e.g., Chennai or Coimbatore).',
  },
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

/**
 * Common 2-digit NIC (2004/2008) industry division codes used in the first
 * two digits of a CIN's 5-digit NIC/industry segment.
 */
export const NIC_DIVISION_MAP: Record<string, string> = {
  '01': 'Agriculture & Allied Activities',
  '02': 'Forestry & Logging',
  '03': 'Fishing & Aquaculture',
  '05': 'Mining of Coal & Lignite',
  '06': 'Extraction of Crude Petroleum & Natural Gas',
  '10': 'Manufacture of Food Products',
  '11': 'Manufacture of Beverages',
  '13': 'Manufacture of Textiles',
  '14': 'Manufacture of Wearing Apparel',
  '15': 'Food Products, Beverages & Leather',
  '16': 'Manufacture of Wood & Cork Products',
  '17': 'Textiles & Textile Products',
  '18': 'Printing & Recorded Media',
  '19': 'Coke & Refined Petroleum Products',
  '20': 'Chemicals & Chemical Products',
  '21': 'Pharmaceuticals & Medicinal Products',
  '22': 'Rubber & Plastics Products',
  '23': 'Other Non-Metallic Mineral Products',
  '24': 'Basic Metals & Chemicals',
  '25': 'Fabricated Metal Products',
  '26': 'Computer, Electronic & Optical Products',
  '27': 'Electrical Equipment',
  '28': 'Machinery & Equipment',
  '29': 'Motor Vehicles & Trailers',
  '30': 'Other Transport Equipment',
  '31': 'Manufacture of Furniture',
  '32': 'Other Manufacturing',
  '34': 'Motor Vehicles & Auto Components',
  '35': 'Electricity, Gas & Power Supply',
  '36': 'Water Collection, Treatment & Supply',
  '38': 'Waste Management & Recycling',
  '40': 'Electricity, Gas & Power Supply',
  '41': 'Construction of Buildings',
  '42': 'Civil Engineering',
  '43': 'Specialized Construction Activities',
  '45': 'Construction & Infrastructure',
  '46': 'Wholesale Trade',
  '47': 'Retail Trade',
  '49': 'Land Transport & Pipelines',
  '50': 'Water Transport & Auto Sales',
  '51': 'Air Transport & Wholesale Trade',
  '52': 'Warehousing, Logistics & Retail Trade',
  '53': 'Postal & Courier Activities',
  '55': 'Hospitality & Accommodation',
  '56': 'Food & Beverage Service Activities',
  '58': 'Publishing Activities',
  '59': 'Media, Film & Sound Production',
  '60': 'Land Transport & Broadcasting',
  '61': 'Telecommunications',
  '62': 'IT, Software & Computer Services',
  '63': 'Information Services & Data Processing',
  '64': 'Financial Services & Banking',
  '65': 'Financial & Insurance Activities',
  '66': 'Auxiliary Financial Services',
  '68': 'Real Estate Activities',
  '69': 'Legal & Accounting Activities',
  '70': 'Real Estate & Management Consultancy',
  '71': 'Architecture, Engineering & Testing',
  '72': 'IT, Computer Services & R&D',
  '73': 'Advertising & Market Research',
  '74': 'Business & Professional Services',
  '77': 'Rental & Leasing Activities',
  '78': 'Employment & Staffing Activities',
  '79': 'Travel Agency & Tour Operators',
  '80': 'Education & Security Services',
  '82': 'Office Admin & Business Support',
  '85': 'Education & Healthcare',
  '86': 'Human Health & Hospital Activities',
  '88': 'Social Work Activities',
  '90': 'Arts & Entertainment',
  '93': 'Sports, Amusement & Recreation',
  '96': 'Other Personal Service Activities',
};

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
    value: 'U62013MH2023PTC411571',
    variant: 'valid',
  },
  {
    id: 'valid-llpin',
    label: 'Valid LLPIN',
    value: 'AAA-1234',
    variant: 'valid',
  },
];

export const ERROR_SAMPLE_IDENTIFIERS: SampleIdentifier[] = [
  {
    id: 'wrong-state',
    label: 'Wrong State Code',
    value: 'L17110ZZ1973PLC019786',
    description: 'Unknown 2-letter state code "ZZ".',
    variant: 'invalid',
  },
  {
    id: 'wrong-type-pvt',
    label: 'Wrong Company Type (PVT)',
    value: 'L17110MH1973PVT019786',
    description: 'Common typo; MCA uses "PTC" for Private Ltd.',
    variant: 'invalid',
  },
  {
    id: 'future-year',
    label: 'Future Year',
    value: 'L17110MH2099PLC019786',
    description: 'Incorporation year exceeds the current year.',
    variant: 'invalid',
  },
  {
    id: 'multi-error',
    label: 'Multiple Segment Errors',
    value: 'X17A10ZZ2099XYZ01978B',
    description: 'Triggers errors across all 6 CIN segments.',
    variant: 'invalid',
  },
  {
    id: 'too-long',
    label: 'Too Long (60+ chars)',
    value: 'L17110MH1973PLC019786EXTRA1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ',
    description: 'Exceeds 21 chars; tests safe wrapping & counts.',
    variant: 'invalid',
  },
];
