# CIN & LLPIN Format Specification (Reference)

Concise reference for the rules implemented in `src/lib/cinData.ts` and `src/lib/cinParser.ts`.

## Corporate Identity Number (CIN)

A CIN is an exact **21-character** alphanumeric identifier assigned by the Ministry of Corporate Affairs (MCA), India, with no spaces or separators.

Example: `L17110MH1973PLC019786`

### 6 Segments

| # | Position (0-indexed) | Length | Field | Validation Rule |
|---|---|---|---|---|
| 1 | `0..1` | 1 | Listing Status | `L` (Listed) or `U` (Unlisted) |
| 2 | `1..6` | 5 | NIC / Industry Code | 5 ASCII digits (`0–9`); first 2 digits mapped via `NIC_DIVISION_MAP` |
| 3 | `6..8` | 2 | State / UT Code | Must exist in `STATE_UT_MAP` |
| 4 | `8..12` | 4 | Year of Incorporation | 4 digits, `1850 <= year <= referenceYear` |
| 5 | `12..15` | 3 | Company Type / Ownership | Must exist in `COMPANY_TYPE_MAP` |
| 6 | `15..21` | 6 | Registration Number | 6 ASCII digits (`0–9`) |

> **Why `1850`?** India's first Joint Stock Companies Act (Act XLIII of 1850) introduced formal corporate registration prior to the Companies Acts of 1857, 1956, and 2013.

### Accepted Company Type Codes (`COMPANY_TYPE_MAP`)

| Code | Meaning |
|---|---|
| `PLC` | Public Limited Company |
| `PTC` | Private Limited Company |
| `OPC` | One Person Company |
| `GOI` | Government of India Company |
| `SGC` | State Government Company |
| `NPL` | Not-for-Profit (Section 8) Company |
| `FLC` | Foreign Company |
| `FTC` | Subsidiary of Foreign Company |
| `ULL` | Unlimited Public Company |
| `ULT` | Unlimited Private Company |
| `GAP` | Guarantee and Association Company (Public) |
| `GAT` | Guarantee and Association Company (Private) |

### Indian State / UT Codes (`STATE_UT_MAP`)

Includes all 28 States, 8 Union Territories, and legacy/alternate codes found in historical MCA filings:

- **Primary codes:** `AN`, `AP`, `AR`, `AS`, `BR`, `CH`, `CT`, `DD`, `DL`, `DN`, `GA`, `GJ`, `HP`, `HR`, `JH`, `JK`, `KA`, `KL`, `LA`, `LD`, `MH`, `ML`, `MN`, `MP`, `MZ`, `NL`, `OR`, `PB`, `PY`, `RJ`, `SK`, `TG`, `TN`, `TR`, `UP`, `UR`, `WB`.
- **Legacy / alternate & pre-merger codes accepted:**
  - `CT` / `CG` — Chhattisgarh (`CT` primary; `CG` alternate/legacy)
  - `OR` / `OD` — Odisha (`OR` primary; `OD` alternate)
  - `TG` / `TS` — Telangana (`TG` primary; `TS` transitional/legacy)
  - `UR` / `UT` — Uttarakhand (`UR` primary; `UT` legacy Uttaranchal)
  - `DN` / `DD` — Dadra and Nagar Haveli / Daman and Diu (pre-merger UT codes; merged in 2020)

### 2-Digit NIC Division Mapping Notes

- The parser extracts `nicVal.slice(0, 2)` and looks it up in `NIC_DIVISION_MAP` covering common **NIC 2004/2008** divisions (e.g., `17` Textiles, `20`/`24` Chemicals, `45` Construction, `55`/`56` Hospitality, `62`/`72` IT & Software, `64`/`65` Financial Services, `69` Legal & Accounting, `74` Business/Professional Services, `85`/`86` Education & Healthcare).
- Note that MCA CINs issued under older filings use NIC 2004 while newer filings use NIC 2008, so a few divisions carry dual labels where definitions shifted (e.g., `24`, `70`, `72`, `80`, `85`).
- Any valid 5-digit code whose 2-digit prefix is not in `NIC_DIVISION_MAP` still passes validation and displays `Division XX` with a clarifying note.

---

## Limited Liability Partnership Identification Number (LLPIN)

An LLPIN is a **7–8 character** identifier consisting of:

- **Prefix:** 3 uppercase ASCII letters (`A–Z`)
- **Separator:** Optional hyphen (`-`) — normalized output always uses `XXX-XXXX`
- **Serial:** 4 ASCII digits (`0–9`)

Examples: `AAA-1234`, `AAA1234`, `  aaa - 1234  `, `ABC–4567` → all normalize to `XXX-XXXX`.

## Scope Disclaimer

Validation confirms **format and decoded structure only**. Always cross-check live status, legal name, and filing compliance against the official MCA21 portal.
