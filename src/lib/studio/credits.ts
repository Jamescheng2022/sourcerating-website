// Public photo credits. Every entry verified against this repo's own
// rights records (src/data/photo-library.json, editorial-media.json captions,
// docs/editorial/evidence/*-photo-rights-*). Internal ledger kept separately
// in docs/studio/ASSET-LICENSES.md.

export interface CreditEntry {
  title: string;
  creator: string;
  sourceUrl: string;
  licenseName: string;
  licenseUrl: string;
  changes: ChangeKind;
}

// Keys into the localized strings on the credits page.
export type ChangeKind = "resize" | "crop" | "asPublished";

const W = "https://commons.wikimedia.org/wiki/File:";
const CCBY2 = "https://creativecommons.org/licenses/by/2.0/";
const CCBY40 = "https://creativecommons.org/licenses/by/4.0/";
const CCBYSA20 = "https://creativecommons.org/licenses/by-sa/2.0/";
const CCBYSA30 = "https://creativecommons.org/licenses/by-sa/3.0/";
const CCBYSA40 = "https://creativecommons.org/licenses/by-sa/4.0/";
const resize = "resize" as const;

export const CREDITS: CreditEntry[] = [
  { title: "X-Ray fluorescence analyzer (IAEA)", creator: "IAEA Imagebank (Dean Calma / IAEA)", sourceUrl: `${W}X-Ray_Fluorescence_Analyzer_(03010733)_(45372292762).jpg`, licenseName: "CC BY 2.0", licenseUrl: CCBY2, changes: resize },
  { title: "Bench XRF analyser", creator: "Encik Tekateki", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=bench+XRF+analyser+Encik+Tekateki", licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "XRF screening laboratory", creator: "Dean Calma / IAEA", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=XRF+screening+laboratory+IAEA", licenseName: "CC BY-SA 2.0", licenseUrl: CCBYSA20, changes: resize },
  { title: "Automated ultrasonic testing of steel tube", creator: "Andrzej Otrębski", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=ultrasonic+testing+steel+tube+Otr%C4%99bski", licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Weld gauge calibration check", creator: "Tatrankamzik", sourceUrl: `${W}Wzorcowanie_spoinomierza_suwmiarkowego.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Plug-gauge calibration, metrology laboratory", creator: "NASA / Lauren Hughes", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=NASA+Armstrong+metrology+plug+gauge+calibration", licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Dimensional inspection of bridge cable band", creator: "Goodwin Steel Castings", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=dimensional+inspection+cable+band+Jiangyin+Bridge", licenseName: "CC BY-SA 2.0", licenseUrl: CCBYSA20, changes: resize },
  { title: "Industrial production line in a large factory", creator: "Shixart1985 / Nenad Stojković", sourceUrl: `${W}Industrial_production_line_operating_in_a_large_modern_factory.jpg`, licenseName: "CC BY 2.0", licenseUrl: CCBY2, changes: resize },
  { title: "Robotic welding cell", creator: "Ana 2016", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=robotic+welding+cell+Xcentric+Ripper", licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Installed polyurethane screening deck", creator: "Peter Craven", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=polyurethane+screening+deck+M2500+Craven", licenseName: "CC BY 2.0", licenseUrl: CCBY2, changes: resize },
  { title: "Fabric filter elements (bag house interior)", creator: "Tetris L", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=bag+filter+fabric+elements+Tetris", licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Automated industrial packing station", creator: "Work With Sounds", sourceUrl: `${W}Automatic_packing_station.JPG`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Steel coils — Leeco Steel", creator: "Antonio Carlos Rosset (Arosset)", sourceUrl: `${W}Steel_Coils_-_Leeco_Steel_-_Antonio_Rosset.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Shipping container, Port of Rotterdam", creator: "AgainErick", sourceUrl: `${W}Shipping_container_-_Port_of_Rotterdam_-_2017_-_3.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Hand in filing cabinet", creator: "Watty62", sourceUrl: `${W}Hand_in_filing_cabinet.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "U.S. Customs container inspection, Port of NY/NJ", creator: "CBP Photography / U.S. Customs and Border Protection", sourceUrl: `${W}U_S_Customs_%26_Border_Protection_Port_of_New_York_-_Newark_Resumes_Vessel_and_Cargo_Container_Inspection_Following_Hurricane_Sandy_(8167609897).jpg`, licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Plywood-clad shipping cases with timber skids", creator: "VCCmatt", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=plywood+shipping+cases+timber+skids+VCCmatt", licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Forklift loading palletized cargo into a container, Thailand", creator: "Goterrestrial", sourceUrl: `${W}Container_loading_with_forklift_at_warehouse_in_Thailand.jpg`, licenseName: "CC BY 4.0", licenseUrl: CCBY40, changes: resize },
  { title: "Bolted splice connection on a bridge", creator: "Thermos", sourceUrl: `${W}Bolted_joint_bridge.jpg`, licenseName: "CC BY-SA 3.0", licenseUrl: CCBYSA30, changes: "crop" },
  { title: "Precast pavement fabrication — fitting reinforcement", creator: "Federal Highway Administration", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=precast+pavement+fabrication+Midland+Virginia+reinforcement", licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Engineers reviewing drawings at Blue Grass plant", creator: "PEO ACWA", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=electricians+reviewing+paper+drawings+Blue+Grass+plant", licenseName: "CC BY 2.0", licenseUrl: CCBY2, changes: resize },
  { title: "Contracting staff reviewing paperwork", creator: "Staff Sgt. Robert Barnett", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=contracting+officer+paperwork+Transit+Center+Manas+Barnett", licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Contracting specialist completing a paper form", creator: "Senior Airman Thomas Karol / U.S. Air Force", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=contracting+specialist+paper+form+Kapaun+Karol", licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Handling technical drawing archives", creator: "Gilliane", sourceUrl: "https://commons.wikimedia.org/w/index.php?search=technical+drawing+archive+box+Gilliane", licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Sleeper slab reinforcement assembly, Utah", creator: "Federal Highway Administration", sourceUrl: `${W}Sleeper_Slab_Reinforcement_Assembly_UT_(8496273558).jpg`, licenseName: "Public domain", licenseUrl: "https://commons.wikimedia.org/wiki/Public_domain", changes: resize },
  { title: "Crane handling a precast concrete column, Manaus", creator: "Bernardobenzecry", sourceUrl: `${W}Precast_Concrete_Column_Moving.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: resize },
  { title: "Structural bolt assemblies on a mast joint", creator: "Ildar Sagdejev (Specious)", sourceUrl: `${W}2008-06-18_Structural_bolts.jpg`, licenseName: "CC BY-SA 3.0", licenseUrl: CCBYSA30, changes: "crop" },
  { title: "Plywood export case with timber skids", creator: "VCCmatt", sourceUrl: `${W}Four-way-forklift-entry-crate-vol-case.jpg`, licenseName: "CC BY-SA 4.0", licenseUrl: CCBYSA40, changes: "crop" },
];
