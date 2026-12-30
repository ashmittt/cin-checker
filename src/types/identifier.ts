export type CinSegmentKey =
  | 'listingStatus'
  | 'nicCode'
  | 'stateCode'
  | 'incorporationYear'
  | 'companyType'
  | 'registrationNumber';

export type LlpinSegmentKey = 'prefix' | 'separator' | 'digits';

export interface CinSegmentInfo {
  key: CinSegmentKey;
  label: string;
  shortLabel: string;
  value: string;
  decoded: string;
  description?: string;
  meta?: string;
  note?: string;
  start: number;
  end: number;
  valid: boolean;
  error?: string;
}

export interface ValidCinResult {
  status: 'valid_cin';
  normalized: string;
  rawLength: number;
  normalizedLength: number;
  wasTrimmedOrUppercased: boolean;
  segments: CinSegmentInfo[];
}

export interface ValidLlpinResult {
  status: 'valid_llpin';
  normalized: string;
  rawLength: number;
  normalizedLength: number;
  wasTrimmedOrUppercased: boolean;
  hadHyphen: boolean;
  normalizedSeparatorNote?: string;
  prefix: string;
  digits: string;
}

export type InvalidKind =
  | 'empty'
  | 'too_long'
  | 'too_short'
  | 'cin_segment_error'
  | 'llpin_format_error'
  | 'unrecognized_format';

export interface SegmentError {
  key: CinSegmentKey | LlpinSegmentKey;
  label: string;
  value: string;
  start: number;
  end: number;
  reason: string;
}

export interface InvalidResult {
  status: 'invalid';
  kind: InvalidKind;
  normalized: string;
  rawLength: number;
  normalizedLength: number;
  summary: string;
  hint: string;
  segments?: CinSegmentInfo[];
  errors: SegmentError[];
}

export type IdentifierResult =
  | ValidCinResult
  | ValidLlpinResult
  | InvalidResult;

export interface SampleIdentifier {
  id: string;
  label: string;
  value: string;
  pool: string[];
  description?: string;
  variant: 'valid' | 'invalid';
}
