# Sample-site image replacement list (2026-12-18)

Scope: the six SR Studio sample sites. No R2, production or main-site file was changed.

## Sizes to supply

| Slot | Shown as | Supply |
|---|---|---|
| Hero | full width, cropped to about 16:10 (phone) up to 3:1 (desktop) | 2400×1200 or larger, subject in the middle third, calm lower and upper thirds (text sits there) |
| Product / service card | 2:1 to 16:10 card, or a small square thumbnail | 1200×800, subject centred, readable at 100px |
| Feed thumbnail | recaptured from the built page | 960×427 and 390×550, do not supply by hand |

## Source rules

- A real photograph we own, or one with a recorded commercial-use licence (author, licence, source URL in `ASSET-LICENSES.md` and `credits.ts`).
- No AI-generated or composited product or factory images.
- No readable third-party logo, maker's name, agency insignia or personal name; no identifiable person without a release.
- A sample photo is never presented as the demo company's, or a real customer's, factory, product or staff.

## Done in this batch

| Was | Why | Now |
|---|---|---|
| `/images/precast-inspection.png` (precast hero, cards) | AI-generated (C2PA manifest: OpenAI) | FHWA and CC BY-SA precast photographs `71696178`, `71695794`, `155223623` |
| `/images/hero-factory-audit.png` (steel and precast cards, Studio social image) | AI-generated (same manifest) | `structural-bolts-assembly-joint`, `bolted-joint-bridge`, precast photographs |
| `/images/blog/seller-invoice-port-desktop.jpg` (trading hero) | "BG Freight Line" logo across the picture | plywood shipping cases (VCCmatt), no logo |

The main site still uses both AI files outside Studio (`src/lib/metadata.ts` default social image and others). Not changed here.

## Still to replace: third-party marks

| Priority | File | Where | Visible | Photograph wanted |
|---|---|---|---|---|
| P1 | `blog/coc-mill-sheet-xrf-analyzer-desktop.jpg` | testing hero | HITACHI analyser | hand-held or bench testing with no maker's name |
| P1 | `blog/coc-mill-sheet-port-inspection-desktop.jpg` | trading: export consolidation | CBP officers, TAL, Carrier, Triton | cargo check by unbranded staff |
| P1 | `photography/calibration-sticker-measurement-tolerance-cover.jpg` | testing: calibration certificates | NASA logo, identifiable person | calibration bench or certificate, hands only |
| P2 | `photography/packing-list-weight-container-vgm-cover.jpg` | trading: document packs | KOMATSU, panus, plate | export documents on a desk |
| P2 | `photography/51872404.jpg` | equipment: CNC machining centers | ABB robot (also wrong subject) | CNC machining centre |
| P2 | `photography/80266869.jpg` | advisory hero and consulting | hard-hat stickers, identifiable people | consultants' hands over drawings |
| P2 | `photography/71696178.jpg` | precast hero and cards | JOBOX box | precast yard or mould line |
| P3 | `photography/49889480.jpg` | testing: calibration | Diesella on the gauge | weld or dimensional gauge, no name |
| P3 | `photography/86382741.jpg` | testing: material test reports | maker's name on the instrument (also wrong subject) | a test report sheet with sample |
| P3 | `blog/seller-invoice-factory-desktop.jpg` | equipment hero | small "CISA" mark | machine assembly hall |
| P3 | `blog/seller-invoice-records-desktop.jpg` | advisory: due-diligence packs | names on drawer labels | unlabelled files |

## Still to replace: subject does not match the label

| Priority | Sample / label | Shows now | Photograph wanted |
|---|---|---|---|
| P1 | equipment: press brakes | automated packing station | press brake bending sheet |
| P1 | equipment: spare parts program | vibrating screen deck | labelled spare parts on shelving |
| P1 | equipment: factory acceptance support | filter elements | acceptance test on a finished machine |
| P1 | precast: hollow-core slabs | sleeper-slab reinforcement | stacked hollow-core slabs |
| P1 | precast: precast panels | a precast column being lifted | wall panels in a yard |
| P1 | precast: QC documentation | a hand filling in a form | inspection record beside a precast element |
| P2 | steel: pre-engineered steel (PEB) frames | steel coils | erected PEB frame |
| P2 | steel: galvanizing coordination | steel coils | galvanized members at the bath or in racks |
| P2 | steel: site delivery | plywood crates | steel members on a truck at site |
| P2 | trading: fasteners | bridge splice plate | bolts, nuts and washers in bulk |
| P3 | equipment: after-sales service | production line hall | technician servicing a machine |
| P3 | advisory: training programs | drawing archive | a training session, no faces |
