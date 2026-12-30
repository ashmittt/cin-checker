import { describe, expect, it } from 'vitest';
import {
  COMPANY_TYPE_CODES,
  ERROR_SAMPLE_IDENTIFIERS,
  pickRandomSample,
  SAMPLE_IDENTIFIERS,
} from './cinData';
import { normalizeInput, parseIdentifier } from './cinParser';

const REF_YEAR = 2026;

describe('normalizeInput', () => {
  it('trims leading/trailing whitespace and uppercases input', () => {
    expect(normalizeInput('  l17110mh1973plc019786  ')).toBe(
      'L17110MH1973PLC019786'
    );
    expect(normalizeInput('\taaa-1234\n')).toBe('AAA-1234');
  });
});

describe('parseIdentifier — valid CINs', () => {
  it('parses a valid Listed CIN into all 6 decoded segments', () => {
    const result = parseIdentifier('L17110MH1973PLC019786', REF_YEAR);
    expect(result.status).toBe('valid_cin');
    if (result.status !== 'valid_cin') return;

    expect(result.normalized).toBe('L17110MH1973PLC019786');
    expect(result.segments).toHaveLength(6);
    expect(result.segments[0]).toMatchObject({
      key: 'listingStatus',
      value: 'L',
      decoded: 'Listed',
      valid: true,
    });
    expect(result.segments[1]).toMatchObject({
      key: 'nicCode',
      value: '17110',
      decoded: 'Textiles & Textile Products',
      meta: 'NIC 17',
      valid: true,
    });
    expect(result.segments[2]).toMatchObject({
      key: 'stateCode',
      value: 'MH',
      decoded: 'Maharashtra',
      valid: true,
    });
    expect(result.segments[3]).toMatchObject({
      key: 'incorporationYear',
      value: '1973',
      decoded: '1973',
      meta: '~53 yrs old',
      valid: true,
    });
    expect(result.segments[4]).toMatchObject({
      key: 'companyType',
      value: 'PLC',
      decoded: 'Public Limited Company',
      valid: true,
    });
    expect(result.segments[5]).toMatchObject({
      key: 'registrationNumber',
      value: '019786',
      valid: true,
    });
  });

  it('parses a valid Unlisted CIN with leading/trailing whitespace and lowercase', () => {
    const raw = '   u72900ka2015ptc082345   ';
    const result = parseIdentifier(raw, REF_YEAR);
    expect(result.status).toBe('valid_cin');
    if (result.status !== 'valid_cin') return;

    expect(result.normalized).toBe('U72900KA2015PTC082345');
    expect(result.normalizedLength).toBe(21);
    expect(result.rawLength).toBe(raw.length);
    expect(result.wasTrimmedOrUppercased).toBe(true);
    expect(result.segments[0].decoded).toBe('Unlisted');
    expect(result.segments[2].decoded).toBe('Karnataka');
    expect(result.segments[4].decoded).toBe('Private Limited Company');
  });

  it('accepts primary and alternate/legacy state codes (TG/TS, CG/CT, OD/OR, UT/UR, LA, DN, DD)', () => {
    const codes = [
      ['TG', 'Telangana'],
      ['TS', 'Telangana (Alternate / Legacy Code)'],
      ['CT', 'Chhattisgarh'],
      ['CG', 'Chhattisgarh (Alternate / Legacy Code)'],
      ['OR', 'Odisha'],
      ['OD', 'Odisha (Alternate Code)'],
      ['UR', 'Uttarakhand'],
      ['UT', 'Uttarakhand (Legacy Code)'],
      ['LA', 'Ladakh'],
      ['DN', 'Dadra and Nagar Haveli'],
      ['DD', 'Daman and Diu'],
    ] as const;

    const res = parseIdentifier('L17110MH1973PLC019786', REF_YEAR);
    expect(res.status).toBe('valid_cin');
    if (res.status === 'valid_cin') {
      expect(res.segments[2].note).toContain('state only');
    }

    const tnRes = parseIdentifier('U72900TN2020PTC012345', REF_YEAR);
    expect(tnRes.status).toBe('valid_cin');
    if (tnRes.status === 'valid_cin') {
      expect(tnRes.segments[2].note).toContain('state only');
    }

    for (const [code, expectedName] of codes) {
      const res = parseIdentifier(`U72900${code}2020PTC012345`, REF_YEAR);
      expect(res.status).toBe('valid_cin');
      if (res.status === 'valid_cin') {
        expect(res.segments[2].decoded).toBe(expectedName);
      }
    }
  });

  it('accepts all documented official MCA company type codes', () => {
    for (const code of COMPANY_TYPE_CODES) {
      const res = parseIdentifier(`U72900MH2020${code}012345`, REF_YEAR);
      expect(res.status).toBe('valid_cin');
    }
  });

  it('decodes known 2-digit NIC divisions and falls back cleanly for unmapped divisions', () => {
    const itRes = parseIdentifier('U72900KA2015PTC082345', REF_YEAR);
    expect(itRes.status).toBe('valid_cin');
    if (itRes.status === 'valid_cin') {
      expect(itRes.segments[1].decoded).toBe('IT, Computer Services & R&D');
      expect(itRes.segments[1].meta).toBe('NIC 72');
      expect(itRes.segments[1].note).toContain('division 72');
    }

    const finRes = parseIdentifier('U65990MH2020PTC012345', REF_YEAR);
    expect(finRes.status).toBe('valid_cin');
    if (finRes.status === 'valid_cin') {
      expect(finRes.segments[1].decoded).toBe('Financial & Insurance Activities');
      expect(finRes.segments[1].meta).toBe('NIC 65');
    }

    const unmappedRes = parseIdentifier('U99999MH2020PTC012345', REF_YEAR);
    expect(unmappedRes.status).toBe('valid_cin');
    if (unmappedRes.status === 'valid_cin') {
      expect(unmappedRes.segments[1].decoded).toBe('Division 99');
      expect(unmappedRes.segments[1].note).toContain('not in quick sector lookup');
    }
  });

  it('computes approximate company age relative to referenceYear', () => {
    const current = parseIdentifier('U62010MH2026PTC012345', REF_YEAR);
    expect(current.status).toBe('valid_cin');
    if (current.status === 'valid_cin') {
      expect(current.segments[3].meta).toBe('Incorporated this year');
    }

    const oneYear = parseIdentifier('U62010MH2025PTC012345', REF_YEAR);
    expect(oneYear.status).toBe('valid_cin');
    if (oneYear.status === 'valid_cin') {
      expect(oneYear.segments[3].meta).toBe('~1 yr old');
    }

    const tenYears = parseIdentifier('U62010MH2016PTC012345', REF_YEAR);
    expect(tenYears.status).toBe('valid_cin');
    if (tenYears.status === 'valid_cin') {
      expect(tenYears.segments[3].meta).toBe('~10 yrs old');
    }
  });
});

describe('parseIdentifier — valid LLPINs', () => {
  it('parses a valid LLPIN with hyphen', () => {
    const result = parseIdentifier('AAA-1234', REF_YEAR);
    expect(result.status).toBe('valid_llpin');
    if (result.status !== 'valid_llpin') return;

    expect(result.normalized).toBe('AAA-1234');
    expect(result.prefix).toBe('AAA');
    expect(result.digits).toBe('1234');
    expect(result.hadHyphen).toBe(true);
    expect(result.normalizedSeparatorNote).toBeUndefined();
  });

  it('parses a valid LLPIN without hyphen and normalizes to XXX-XXXX', () => {
    const result = parseIdentifier('aab9876', REF_YEAR);
    expect(result.status).toBe('valid_llpin');
    if (result.status !== 'valid_llpin') return;

    expect(result.normalized).toBe('AAB-9876');
    expect(result.hadHyphen).toBe(false);
    expect(result.wasTrimmedOrUppercased).toBe(true);
  });

  it('normalizes spaces around hyphen and pasted en/em-dashes in LLPIN', () => {
    const spaced = parseIdentifier('  aaa - 1234  ', REF_YEAR);
    expect(spaced.status).toBe('valid_llpin');
    if (spaced.status === 'valid_llpin') {
      expect(spaced.normalized).toBe('AAA-1234');
      expect(spaced.normalizedSeparatorNote).toContain('spaces');
    }

    const enDash = parseIdentifier('ABC–4567', REF_YEAR);
    expect(enDash.status).toBe('valid_llpin');
    if (enDash.status === 'valid_llpin') {
      expect(enDash.normalized).toBe('ABC-4567');
      expect(enDash.normalizedSeparatorNote).toContain('dash');
    }

    const emDash = parseIdentifier('ABC — 4567', REF_YEAR);
    expect(emDash.status).toBe('valid_llpin');
    if (emDash.status === 'valid_llpin') {
      expect(emDash.normalized).toBe('ABC-4567');
      expect(emDash.normalizedSeparatorNote).toContain('spaces');
    }
  });
});

describe('parseIdentifier — invalid inputs', () => {
  it('handles empty and whitespace-only input calmly', () => {
    for (const input of ['', '   ', '\t\n']) {
      const result = parseIdentifier(input, REF_YEAR);
      expect(result.status).toBe('invalid');
      if (result.status === 'invalid') {
        expect(result.kind).toBe('empty');
      }
    }
  });

  it('flags invalid listing status prefix (not L or U)', () => {
    const result = parseIdentifier('X17110MH1973PLC019786', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.kind).toBe('cin_segment_error');
    expect(result.errors.map((e) => e.key)).toEqual(['listingStatus']);
  });

  it('flags non-numeric NIC industry code', () => {
    const result = parseIdentifier('L17A10MH1973PLC019786', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.errors.map((e) => e.key)).toEqual(['nicCode']);
  });

  it('flags unknown State/UT code', () => {
    const result = parseIdentifier('L17110ZZ1973PLC019786', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.kind).toBe('cin_segment_error');
    expect(result.errors.map((e) => e.key)).toEqual(['stateCode']);
    expect(result.errors[0].reason).toContain('ZZ');
  });

  it('flags invalid, pre-1850, and future incorporation years', () => {
    const nonNumeric = parseIdentifier('L17110MH19X3PLC019786', REF_YEAR);
    expect(nonNumeric.status).toBe('invalid');
    if (nonNumeric.status === 'invalid') {
      expect(nonNumeric.errors.map((e) => e.key)).toEqual(['incorporationYear']);
    }

    const tooEarly = parseIdentifier('L17110MH1800PLC019786', REF_YEAR);
    expect(tooEarly.status).toBe('invalid');
    if (tooEarly.status === 'invalid') {
      expect(tooEarly.errors[0].reason).toContain('1850');
    }

    const future = parseIdentifier('L17110MH2099PLC019786', REF_YEAR);
    expect(future.status).toBe('invalid');
    if (future.status === 'invalid') {
      expect(future.errors[0].reason).toContain('future');
    }
  });

  it('flags unknown company type code', () => {
    const result = parseIdentifier('L17110MH1973XYZ019786', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.errors.map((e) => e.key)).toEqual(['companyType']);
    expect(result.errors[0].reason).toContain('XYZ');
  });

  it('flags non-numeric registration number', () => {
    const result = parseIdentifier('L17110MH1973PLC01978Z', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.errors.map((e) => e.key)).toEqual(['registrationNumber']);
  });

  it('reports multiple simultaneous CIN segment errors', () => {
    const result = parseIdentifier('X17A10ZZ2099XYZ01978A', REF_YEAR);
    expect(result.status).toBe('invalid');
    if (result.status !== 'invalid') return;

    expect(result.errors.map((e) => e.key)).toEqual([
      'listingStatus',
      'nicCode',
      'stateCode',
      'incorporationYear',
      'companyType',
      'registrationNumber',
    ]);
  });

  it('flags malformed LLPIN prefix and digits', () => {
    const badPrefix = parseIdentifier('AB1-1234', REF_YEAR);
    expect(badPrefix.status).toBe('invalid');
    if (badPrefix.status === 'invalid') {
      expect(badPrefix.kind).toBe('llpin_format_error');
      expect(badPrefix.errors.map((e) => e.key)).toEqual(['prefix']);
    }

    const badDigits = parseIdentifier('AAA-12A4', REF_YEAR);
    expect(badDigits.status).toBe('invalid');
    if (badDigits.status === 'invalid') {
      expect(badDigits.kind).toBe('llpin_format_error');
      expect(badDigits.errors.map((e) => e.key)).toEqual(['digits']);
    }
  });

  it('handles very long inputs (60+ and 200+ chars) with accurate raw and normalized counts', () => {
    const longInput = '  ' + 'A'.repeat(65) + '  ';
    const res = parseIdentifier(longInput, REF_YEAR);
    expect(res.status).toBe('invalid');
    if (res.status !== 'invalid') return;

    expect(res.kind).toBe('too_long');
    expect(res.normalizedLength).toBe(65);
    expect(res.rawLength).toBe(69);
    expect(res.summary).toContain('65');

    const extraLong = 'L17110MH1973PLC019786' + '9'.repeat(200);
    const res2 = parseIdentifier(extraLong, REF_YEAR);
    expect(res2.status).toBe('invalid');
    if (res2.status !== 'invalid') return;

    expect(res2.kind).toBe('too_long');
    expect(res2.normalizedLength).toBe(221);
    expect(res2.hint).toContain('L17110MH1973PLC019786');
  });
});

describe('sample pools & pickRandomSample', () => {
  it('every sample in the valid pools parses cleanly', () => {
    for (const sample of SAMPLE_IDENTIFIERS) {
      expect(sample.pool.length).toBeGreaterThanOrEqual(5);
      for (const entry of sample.pool) {
        const res = parseIdentifier(entry, REF_YEAR);
        if (sample.id === 'valid-llpin') {
          expect(res.status, entry).toBe('valid_llpin');
        } else {
          expect(res.status, entry).toBe('valid_cin');
        }
      }
    }
  });

  it('every sample in the invalid pools fails with the expected category', () => {
    for (const sample of ERROR_SAMPLE_IDENTIFIERS) {
      expect(sample.pool.length).toBeGreaterThanOrEqual(3);
      for (const entry of sample.pool) {
        const res = parseIdentifier(entry, REF_YEAR);
        expect(res.status, entry).toBe('invalid');
        if (res.status !== 'invalid') continue;

        if (sample.id === 'wrong-state') {
          expect(res.kind).toBe('cin_segment_error');
          expect(res.errors.map((e) => e.key)).toContain('stateCode');
        } else if (sample.id === 'wrong-type-pvt') {
          expect(res.kind).toBe('cin_segment_error');
          expect(res.errors.map((e) => e.key)).toContain('companyType');
        } else if (sample.id === 'future-year') {
          expect(res.kind).toBe('cin_segment_error');
          expect(res.errors.map((e) => e.key)).toContain('incorporationYear');
        } else if (sample.id === 'multi-error') {
          expect(res.kind).toBe('cin_segment_error');
          expect(res.errors.length).toBeGreaterThanOrEqual(5);
        } else if (sample.id === 'too-long') {
          expect(res.kind).toBe('too_long');
          expect(res.normalizedLength).toBeGreaterThanOrEqual(60);
        }
      }
    }
  });

  it('pickRandomSample avoids repeating the current value back-to-back', () => {
    const pool = ['AAA-1234', 'AAB-9876', '  aae - 2468  '];
    for (let i = 0; i < 30; i++) {
      expect(pickRandomSample(pool, 'AAA-1234')).not.toBe('AAA-1234');
      expect(pickRandomSample(pool, 'aae - 2468').trim().toUpperCase()).not.toBe(
        'AAE - 2468'
      );
    }
  });
});
