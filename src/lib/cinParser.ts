import type {
  CinSegmentInfo,
  IdentifierResult,
  SegmentError,
} from '../types/identifier';
import {
  CIN_EXPECTED_LENGTH,
  COMPANY_TYPE_CODES,
  COMPANY_TYPE_MAP,
  LISTING_STATUS_MAP,
  LLPIN_MAX_LENGTH,
  LLPIN_MIN_LENGTH,
  MIN_INCORPORATION_YEAR,
  NIC_DIVISION_MAP,
  STATE_UT_MAP,
} from './cinData';

const DIGITS_ONLY = /^[0-9]+$/;
const LLPIN_CLEAN_REGEX = /^([A-Z]{3})(-?)([0-9]{4})$/;
const LLPIN_FLEXIBLE_REGEX = /^([A-Z]{3})(\s*[-–—]\s*)([0-9]{4})$/;
const LLPIN_ATTEMPT_REGEX = /^([A-Z0-9]{3})(?:\s*([-–—])\s*)?([A-Z0-9]{4})$/;

/**
 * Normalizes raw user input by trimming leading/trailing whitespace
 * and converting ASCII letters to uppercase.
 */
export function normalizeInput(raw: string): string {
  return raw.trim().toUpperCase();
}

/**
 * Parses and validates an Indian CIN (21 chars) or LLPIN (7–8 chars).
 * Pure function with optional `referenceYear` for deterministic unit testing.
 */
export function parseIdentifier(
  raw: string,
  referenceYear: number = new Date().getFullYear()
): IdentifierResult {
  const rawLength = raw.length;
  const normalized = normalizeInput(raw);
  const normalizedLength = normalized.length;
  const wasTrimmedOrUppercased = raw !== normalized;

  if (normalizedLength === 0) {
    return {
      status: 'invalid',
      kind: 'empty',
      normalized,
      rawLength,
      normalizedLength,
      summary: 'Enter a CIN or LLPIN to check its format.',
      hint: 'Paste a 21-character CIN (e.g., L17110MH1973PLC019786) or an LLPIN (e.g., AAA-1234), or pick a sample below.',
      errors: [],
    };
  }

  // 1. Clean LLPIN match (AAA-1234 or AAA1234)
  const cleanLlpinMatch = normalized.match(LLPIN_CLEAN_REGEX);
  if (cleanLlpinMatch) {
    const [, prefix, sep, digits] = cleanLlpinMatch;
    return {
      status: 'valid_llpin',
      normalized: `${prefix}-${digits}`,
      rawLength,
      normalizedLength,
      wasTrimmedOrUppercased,
      hadHyphen: sep === '-',
      prefix,
      digits,
    };
  }

  // 2. Flexible LLPIN match: spaces around hyphen or pasted en/em-dash (e.g., "AAA - 1234", "AAA–1234")
  const flexLlpinMatch = normalized.match(LLPIN_FLEXIBLE_REGEX);
  if (flexLlpinMatch) {
    const [, prefix, rawSep, digits] = flexLlpinMatch;
    const hasUnicodeDash = /[–—]/.test(rawSep);
    const hasSpacesAroundSep = /\s/.test(rawSep);

    let normalizedSeparatorNote = 'Formatted to the standard XXX-XXXX structure.';
    if (hasUnicodeDash && hasSpacesAroundSep) {
      normalizedSeparatorNote =
        'Normalized pasted dash and surrounding spaces to a standard hyphen (-).';
    } else if (hasUnicodeDash) {
      normalizedSeparatorNote =
        'Replaced pasted en/em-dash with a standard hyphen (-).';
    } else if (hasSpacesAroundSep) {
      normalizedSeparatorNote =
        'Removed extra spaces around the hyphen to match XXX-XXXX.';
    }

    return {
      status: 'valid_llpin',
      normalized: `${prefix}-${digits}`,
      rawLength,
      normalizedLength,
      wasTrimmedOrUppercased,
      hadHyphen: true,
      normalizedSeparatorNote,
      prefix,
      digits,
    };
  }

  // 3. Exact 21-character CIN candidate — validate every segment independently
  if (normalizedLength === CIN_EXPECTED_LENGTH) {
    return parseCinCandidate(
      normalized,
      rawLength,
      normalizedLength,
      wasTrimmedOrUppercased,
      referenceYear
    );
  }

  // 4. Too long (> 21 chars after trim)
  if (normalizedLength > CIN_EXPECTED_LENGTH) {
    const prefix21 = normalized.slice(0, CIN_EXPECTED_LENGTH);
    const prefixLooksLikeCin =
      parseCinCandidate(
        prefix21,
        CIN_EXPECTED_LENGTH,
        CIN_EXPECTED_LENGTH,
        false,
        referenceYear
      ).status === 'valid_cin';

    const extraCount = normalizedLength - CIN_EXPECTED_LENGTH;
    const hint = prefixLooksLikeCin
      ? `The first 21 characters (${prefix21}) form a valid CIN — try removing the ${extraCount} extra trailing character${extraCount === 1 ? '' : 's'}.`
      : `Remove extra characters or spaces. A valid CIN is always 21 characters, and an LLPIN is 7–8 characters (e.g., AAA-1234).`;

    return {
      status: 'invalid',
      kind: 'too_long',
      normalized,
      rawLength,
      normalizedLength,
      summary: `Input is too long (${normalizedLength} characters entered).`,
      hint,
      errors: [],
    };
  }

  // 5. LLPIN-like malformed candidate (e.g., AB1-1234, AAA-12A4, AAA – 12A4)
  const llpinAttemptMatch = normalized.match(LLPIN_ATTEMPT_REGEX);
  if (llpinAttemptMatch) {
    const [, prefix, sep = '', digits] = llpinAttemptMatch;
    const errors: SegmentError[] = [];

    if (!/^[A-Z]{3}$/.test(prefix)) {
      errors.push({
        key: 'prefix',
        label: 'LLPIN Letter Prefix (3 letters)',
        value: prefix,
        start: 0,
        end: 3,
        reason: `Expected 3 letters (A–Z) for the LLPIN prefix, got "${prefix}".`,
      });
    }

    if (!DIGITS_ONLY.test(digits)) {
      const digitsStart = normalized.length - 4;
      errors.push({
        key: 'digits',
        label: 'LLPIN Serial Number (4 digits)',
        value: digits,
        start: digitsStart,
        end: normalized.length,
        reason: `Expected 4 digits (0–9) after the prefix, got "${digits}".`,
      });
    }

    if (sep && /[–—]/.test(sep)) {
      errors.push({
        key: 'separator',
        label: 'Separator',
        value: sep,
        start: 3,
        end: normalized.length - 4,
        reason: 'Use a standard ASCII hyphen (-) instead of an en/em-dash.',
      });
    }

    if (errors.length > 0) {
      return {
        status: 'invalid',
        kind: 'llpin_format_error',
        normalized,
        rawLength,
        normalizedLength,
        summary: `Invalid LLPIN format (${errors.length} issue${errors.length === 1 ? '' : 's'} found).`,
        hint: 'An LLPIN consists of 3 letters, an optional hyphen, and 4 digits (e.g., AAA-1234 or AAA1234).',
        errors,
      };
    }
  }

  // 6. Short or unrecognized length (< 21 chars and not LLPIN)
  if (normalizedLength < LLPIN_MIN_LENGTH) {
    return {
      status: 'invalid',
      kind: 'too_short',
      normalized,
      rawLength,
      normalizedLength,
      summary: `Input is too short (${normalizedLength} character${normalizedLength === 1 ? '' : 's'} entered).`,
      hint: `Expected ${CIN_EXPECTED_LENGTH} characters for a CIN (e.g., L17110MH1973PLC019786) or ${LLPIN_MIN_LENGTH}–${LLPIN_MAX_LENGTH} characters for an LLPIN (e.g., AAA-1234).`,
      errors: [],
    };
  }

  const containsInternalWhitespace = /\s/.test(normalized);
  return {
    status: 'invalid',
    kind: containsInternalWhitespace ? 'unrecognized_format' : 'too_short',
    normalized,
    rawLength,
    normalizedLength,
    summary: `Unrecognized length (${normalizedLength} characters entered).`,
    hint: containsInternalWhitespace
      ? 'Remove spaces inside the identifier. A CIN is 21 characters with no spaces; an LLPIN is 7–8 characters (e.g., AAA-1234).'
      : `A CIN must be exactly ${CIN_EXPECTED_LENGTH} characters (${CIN_EXPECTED_LENGTH - normalizedLength} missing), and an LLPIN must be ${LLPIN_MIN_LENGTH}–${LLPIN_MAX_LENGTH} characters (e.g., AAA-1234).`,
    errors: [],
  };
}

function parseCinCandidate(
  normalized: string,
  rawLength: number,
  normalizedLength: number,
  wasTrimmedOrUppercased: boolean,
  referenceYear: number
): IdentifierResult {
  const listingVal = normalized.slice(0, 1);
  const nicVal = normalized.slice(1, 6);
  const stateVal = normalized.slice(6, 8);
  const yearVal = normalized.slice(8, 12);
  const typeVal = normalized.slice(12, 15);
  const regVal = normalized.slice(15, 21);

  const segments: CinSegmentInfo[] = [];
  const errors: SegmentError[] = [];

  // Segment 1: Listing Status [0, 1)
  const listingEntry = LISTING_STATUS_MAP[listingVal];
  if (listingEntry) {
    segments.push({
      key: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Status',
      value: listingVal,
      decoded: listingEntry.label,
      description: listingEntry.description,
      start: 0,
      end: 1,
      valid: true,
    });
  } else {
    const reason = `Must be "L" (Listed) or "U" (Unlisted). Found "${listingVal}".`;
    segments.push({
      key: 'listingStatus',
      label: 'Listing Status',
      shortLabel: 'Status',
      value: listingVal,
      decoded: 'Invalid prefix',
      start: 0,
      end: 1,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'listingStatus',
      label: 'Listing Status (char 1)',
      value: listingVal,
      start: 0,
      end: 1,
      reason,
    });
  }

  // Segment 2: NIC / Industry Code [1, 6)
  if (DIGITS_ONLY.test(nicVal)) {
    const division = nicVal.slice(0, 2);
    const sectorName = NIC_DIVISION_MAP[division];
    segments.push({
      key: 'nicCode',
      label: 'NIC / Industry Code',
      shortLabel: 'Industry',
      value: nicVal,
      decoded: sectorName ?? `Division ${division}`,
      meta: `NIC ${division}`,
      note: sectorName
        ? `Based on 2-digit NIC division ${division} (NIC 2004/2008).`
        : '5-digit code valid; division not in quick sector lookup.',
      start: 1,
      end: 6,
      valid: true,
    });
  } else {
    const reason = `Must be 5 numeric digits (0–9). Found "${nicVal}".`;
    segments.push({
      key: 'nicCode',
      label: 'NIC / Industry Code',
      shortLabel: 'Industry',
      value: nicVal,
      decoded: 'Invalid NIC code',
      start: 1,
      end: 6,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'nicCode',
      label: 'NIC / Industry Code (chars 2–6)',
      value: nicVal,
      start: 1,
      end: 6,
      reason,
    });
  }

  // Segment 3: State / UT Code [6, 8)
  const stateEntry = STATE_UT_MAP[stateVal];
  if (stateEntry) {
    segments.push({
      key: 'stateCode',
      label: 'State / UT of Registration',
      shortLabel: 'State',
      value: stateVal,
      decoded: stateEntry.name,
      description: 'Jurisdiction of the Registrar of Companies (RoC).',
      note: stateEntry.note,
      start: 6,
      end: 8,
      valid: true,
    });
  } else {
    const reason = `Unknown Indian State/UT code "${stateVal}". Check for a valid 2-letter MCA jurisdiction code (e.g., MH, DL, KA, TG, TS, LA).`;
    segments.push({
      key: 'stateCode',
      label: 'State / UT of Registration',
      shortLabel: 'State',
      value: stateVal,
      decoded: 'Unknown State/UT',
      start: 6,
      end: 8,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'stateCode',
      label: 'State / UT Code (chars 7–8)',
      value: stateVal,
      start: 6,
      end: 8,
      reason,
    });
  }

  // Segment 4: Year of Incorporation [8, 12)
  if (!DIGITS_ONLY.test(yearVal)) {
    const reason = `Must be a 4-digit numeric year. Found "${yearVal}".`;
    segments.push({
      key: 'incorporationYear',
      label: 'Year of Incorporation',
      shortLabel: 'Year',
      value: yearVal,
      decoded: 'Invalid year',
      start: 8,
      end: 12,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'incorporationYear',
      label: 'Year of Incorporation (chars 9–12)',
      value: yearVal,
      start: 8,
      end: 12,
      reason,
    });
  } else {
    const yearNum = Number(yearVal);
    if (yearNum < MIN_INCORPORATION_YEAR) {
      const reason = `Year ${yearVal} is earlier than ${MIN_INCORPORATION_YEAR} (India's first Joint Stock Companies Act).`;
      segments.push({
        key: 'incorporationYear',
        label: 'Year of Incorporation',
        shortLabel: 'Year',
        value: yearVal,
        decoded: 'Year out of range',
        start: 8,
        end: 12,
        valid: false,
        error: reason,
      });
      errors.push({
        key: 'incorporationYear',
        label: 'Year of Incorporation (chars 9–12)',
        value: yearVal,
        start: 8,
        end: 12,
        reason,
      });
    } else if (yearNum > referenceYear) {
      const reason = `Year ${yearVal} is in the future (cannot exceed ${referenceYear}).`;
      segments.push({
        key: 'incorporationYear',
        label: 'Year of Incorporation',
        shortLabel: 'Year',
        value: yearVal,
        decoded: 'Future year',
        start: 8,
        end: 12,
        valid: false,
        error: reason,
      });
      errors.push({
        key: 'incorporationYear',
        label: 'Year of Incorporation (chars 9–12)',
        value: yearVal,
        start: 8,
        end: 12,
        reason,
      });
    } else {
      const age = referenceYear - yearNum;
      const ageLabel =
        age === 0
          ? 'Incorporated this year'
          : age === 1
            ? '~1 yr old'
            : `~${age} yrs old`;
      segments.push({
        key: 'incorporationYear',
        label: 'Year of Incorporation',
        shortLabel: 'Year',
        value: yearVal,
        decoded: yearVal,
        meta: ageLabel,
        description: `Valid range ${MIN_INCORPORATION_YEAR}–${referenceYear}.`,
        start: 8,
        end: 12,
        valid: true,
      });
    }
  }

  // Segment 5: Company Type [12, 15)
  const typeEntry = COMPANY_TYPE_MAP[typeVal];
  if (typeEntry) {
    segments.push({
      key: 'companyType',
      label: 'Company Type / Ownership',
      shortLabel: 'Type',
      value: typeVal,
      decoded: typeEntry.name,
      description: typeEntry.description,
      start: 12,
      end: 15,
      valid: true,
    });
  } else {
    const reason = `Unknown company type code "${typeVal}". Expected one of: ${COMPANY_TYPE_CODES.join(', ')}.`;
    segments.push({
      key: 'companyType',
      label: 'Company Type / Ownership',
      shortLabel: 'Type',
      value: typeVal,
      decoded: 'Unknown company type',
      start: 12,
      end: 15,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'companyType',
      label: 'Company Type (chars 13–15)',
      value: typeVal,
      start: 12,
      end: 15,
      reason,
    });
  }

  // Segment 6: Registration Number [15, 21)
  if (DIGITS_ONLY.test(regVal)) {
    segments.push({
      key: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      value: regVal,
      decoded: regVal,
      description: '6-digit sequential registration number assigned by the RoC.',
      start: 15,
      end: 21,
      valid: true,
    });
  } else {
    const reason = `Must be 6 numeric digits (0–9). Found "${regVal}".`;
    segments.push({
      key: 'registrationNumber',
      label: 'Registration Number',
      shortLabel: 'Reg. No.',
      value: regVal,
      decoded: 'Invalid reg. number',
      start: 15,
      end: 21,
      valid: false,
      error: reason,
    });
    errors.push({
      key: 'registrationNumber',
      label: 'Registration Number (chars 16–21)',
      value: regVal,
      start: 15,
      end: 21,
      reason,
    });
  }

  if (errors.length === 0) {
    return {
      status: 'valid_cin',
      normalized,
      rawLength,
      normalizedLength,
      wasTrimmedOrUppercased,
      segments,
    };
  }

  return {
    status: 'invalid',
    kind: 'cin_segment_error',
    normalized,
    rawLength,
    normalizedLength,
    summary: `Invalid CIN — ${errors.length} segment error${errors.length === 1 ? '' : 's'} detected.`,
    hint: 'Review the highlighted segment(s) below to see what failed and the expected format.',
    segments,
    errors,
  };
}
