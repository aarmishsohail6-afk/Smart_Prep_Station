/**
 * Delivery areas + fees (shared by client and server; no server-only imports).
 *
 * DEFAULT_KARACHI_AREAS is the built-in list that ships with the site. When an
 * admin uploads a CSV (Admin > Settings > Shipping) the uploaded list replaces
 * it; deleting the upload restores these defaults.
 */

export interface DeliveryArea {
  name: string;
  fee: number;
}

export const DEFAULT_KARACHI_AREAS: DeliveryArea[] = [
  { name: "Ancholi", fee: 270 },
  { name: "Bahadurabad", fee: 270 },
  { name: "Baldia Town", fee: 350 },
  { name: "Bin Qasim", fee: 200 },
  { name: "Buffer Zone", fee: 300 },
  { name: "Cantt Station", fee: 200 },
  { name: "City Station", fee: 200 },
  { name: "Clifton Block 1", fee: 250 },
  { name: "Clifton Block 2", fee: 250 },
  { name: "Clifton Block 3", fee: 200 },
  { name: "Clifton Block 4", fee: 250 },
  { name: "Clifton Block 5", fee: 200 },
  { name: "Clifton Block 6", fee: 300 },
  { name: "Clifton Block 7", fee: 200 },
  { name: "Clifton Block 8", fee: 200 },
  { name: "Clifton Block 9", fee: 200 },
  { name: "Defence Phase 1", fee: 200 },
  { name: "Defence Phase 2", fee: 200 },
  { name: "Defence Phase 4", fee: 200 },
  { name: "Defence Phase 5", fee: 200 },
  { name: "Defence Phase 6", fee: 220 },
  { name: "Defence Phase 7", fee: 230 },
  { name: "Defence Phase 8", fee: 309 },
  { name: "Drigh Road", fee: 400 },
  { name: "Empress Market", fee: 200 },
  { name: "Federal B Area Block 1", fee: 270 },
  { name: "Federal B Area Block 2", fee: 300 },
  { name: "Federal B Area Block 3", fee: 250 },
  { name: "Federal B Area Block 4", fee: 270 },
  { name: "Federal B Area Block 5", fee: 270 },
  { name: "Federal B Area Block 6", fee: 240 },
  { name: "Federal B Area Block 7", fee: 270 },
  { name: "Federal B Area Block 8", fee: 350 },
  { name: "Federal B Area Block 9", fee: 300 },
  { name: "Federal B Area Block 10", fee: 270 },
  { name: "Federal B Area Block 11", fee: 300 },
  { name: "Federal B Area Block 12", fee: 300 },
  { name: "Federal B Area Block 13", fee: 320 },
  { name: "Federal B Area Block 14", fee: 270 },
  { name: "Federal B Area Block 15", fee: 300 },
  { name: "Federal B Area Block 16", fee: 270 },
  { name: "Federal B Area Block 17", fee: 270 },
  { name: "Federal B Area Block 18", fee: 340 },
  { name: "Federal B Area Block 19", fee: 350 },
  { name: "Federal B Area Block 20", fee: 340 },
  { name: "Garden", fee: 200 },
  { name: "Gulberg", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 1", fee: 330 },
  { name: "Gulistan-e-Jauhar Block 2", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 3", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 4", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 5", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 6", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 7", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 8", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 9", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 10", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 11", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 12", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 13", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 14", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 15", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 16", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 17", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 18", fee: 340 },
  { name: "Gulistan-e-Jauhar Block 19", fee: 350 },
  { name: "Gulistan-e-Jauhar Block 20", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 1", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 2", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 3", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 4", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 5", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 6", fee: 350 },
  { name: "Gulshan-e-Iqbal Block 7", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 10", fee: 320 },
  { name: "Gulshan-e-Iqbal Block 11", fee: 320 },
  { name: "Gulshan-e-Iqbal Block 13", fee: 300 },
  { name: "Gulshan-e-Iqbal Block 14", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 15", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 16", fee: 270 },
  { name: "Gulshan-e-Iqbal Block 17", fee: 250 },
  { name: "Gulshan-e-Iqbal Block 18", fee: 270 },
  { name: "Gulshan-e-Iqbal Block 19", fee: 300 },
  { name: "Gulzar-e-Hijri", fee: 450 },
  { name: "Hawksbay", fee: 250 },
  { name: "I.I. Chundrigar Road", fee: 200 },
  { name: "Jamshed Town", fee: 200 },
  { name: "Karachi University", fee: 430 },
  { name: "Keamari", fee: 400 },
  { name: "Kharadar", fee: 200 },
  { name: "Korangi", fee: 200 },
  { name: "Korangi Industrial Area", fee: 350 },
  { name: "Landhi", fee: 500 },
  { name: "Liaquatabad", fee: 270 },
  { name: "Lyari", fee: 200 },
  { name: "M.A. Jinnah Road", fee: 200 },
  { name: "Malir", fee: 200 },
  { name: "Malir Cantt", fee: 500 },
  { name: "Manghopir", fee: 300 },
  { name: "Maripur", fee: 350 },
  { name: "Model Colony", fee: 470 },
  { name: "Nazimabad", fee: 270 },
  { name: "Nazimabad Block 1", fee: 230 },
  { name: "Nazimabad Block 2", fee: 230 },
  { name: "Nazimabad Block 3", fee: 250 },
  { name: "Nazimabad Block 4", fee: 230 },
  { name: "New Karachi", fee: 700 },
  { name: "North Karachi Sector 5A", fee: 400 },
  { name: "North Karachi Sector 5B", fee: 850 },
  { name: "North Karachi Sector 5C", fee: 400 },
  { name: "North Karachi Sector 5D", fee: 400 },
  { name: "North Karachi Sector 7A", fee: 400 },
  { name: "North Karachi Sector 7B", fee: 400 },
  { name: "North Karachi Sector 7C", fee: 400 },
  { name: "North Karachi Sector 7D", fee: 400 },
  { name: "North Karachi Sector 11A", fee: 400 },
  { name: "North Karachi Sector 11B", fee: 400 },
  { name: "North Karachi Sector 11C", fee: 400 },
  { name: "North Karachi Sector 11D", fee: 450 },
  { name: "North Karachi Sector 11E", fee: 400 },
  { name: "North Karachi Sector 11F", fee: 400 },
  { name: "North Karachi Sector 11G", fee: 400 },
  { name: "North Karachi Sector 11H", fee: 400 },
  { name: "North Karachi Sector 11I", fee: 440 },
  { name: "North Karachi Sector 11J", fee: 430 },
  { name: "North Karachi Sector 11K", fee: 430 },
  { name: "North Karachi Sector 11L", fee: 400 },
  { name: "North Nazimabad Block A", fee: 250 },
  { name: "North Nazimabad Block B", fee: 250 },
  { name: "North Nazimabad Block C", fee: 270 },
  { name: "North Nazimabad Block D", fee: 270 },
  { name: "North Nazimabad Block E", fee: 270 },
  { name: "North Nazimabad Block F", fee: 250 },
  { name: "North Nazimabad Block G", fee: 270 },
  { name: "North Nazimabad Block H", fee: 270 },
  { name: "North Nazimabad Block I", fee: 300 },
  { name: "North Nazimabad Block J", fee: 340 },
  { name: "North Nazimabad Block K", fee: 300 },
  { name: "North Nazimabad Block L", fee: 300 },
  { name: "North Nazimabad Block M", fee: 300 },
  { name: "North Nazimabad Block N", fee: 300 },
  { name: "Orangi Town", fee: 350 },
  { name: "Pechs", fee: 200 },
  { name: "PIB Colony", fee: 270 },
  { name: "Preedy Street", fee: 200 },
  { name: "Saddar", fee: 200 },
  { name: "Shah Faisal Colony", fee: 400 },
  { name: "Shahrah-e-Faisal", fee: 250 },
  { name: "SITE Area", fee: 330 },
  { name: "Soldier Bazaar", fee: 200 },
  { name: "Surjani Town", fee: 700 },
  { name: "Tariq Road", fee: 230 },
];

export const DELIVERY_AREAS_SETTING_KEY = "deliveryAreas";
export const MAX_DELIVERY_AREAS = 3000;

export interface ParseResult {
  areas: DeliveryArea[];
  errors: string[];
  warnings: string[];
}

/** Split CSV text into rows of cells (RFC 4180 style quotes, auto-detects , ; or tab). */
function splitCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const firstLine = clean.split(/\r?\n/, 1)[0] || "";
  const counts: [string, number][] = [
    [",", (firstLine.match(/,/g) || []).length],
    [";", (firstLine.match(/;/g) || []).length],
    ["\t", (firstLine.match(/\t/g) || []).length],
  ];
  counts.sort((a, b) => b[1] - a[1]);
  const delim = counts[0][1] > 0 ? counts[0][0] : ",";

  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;
  for (let i = 0; i < clean.length; i++) {
    const c = clean[i];
    if (inQuotes) {
      if (c === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else inQuotes = false;
      } else cell += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === delim) {
      row.push(cell);
      cell = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  if (cell !== "" || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ""));
}

const norm = (h: string) => h.toLowerCase().replace(/[^a-z]/g, "");

/**
 * Parse an admin-uploaded CSV with the columns "Area" and "Delivery Price".
 * Any problem in a row is reported with its row number; the caller should
 * reject the whole file if `errors` is non-empty.
 */
export function parseDeliveryAreasCsv(text: string): ParseResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const rows = splitCsv(text);
  if (rows.length === 0) {
    return { areas: [], errors: ["The file is empty."], warnings };
  }

  const header = rows[0].map(norm);
  const areaIdx = header.findIndex((h) => h === "area" || h === "areaname");
  const priceIdx = header.findIndex((h) =>
    ["deliveryprice", "deliveryfee", "deliverycharges", "deliverycharge", "price", "fee"].includes(h)
  );
  if (areaIdx === -1 || priceIdx === -1) {
    return {
      areas: [],
      errors: ['The first row must be a header with the columns "Area" and "Delivery Price".'],
      warnings,
    };
  }

  const byKey = new Map<string, DeliveryArea>();
  for (let r = 1; r < rows.length; r++) {
    const line = r + 1;
    const name = (rows[r][areaIdx] || "").replace(/\s+/g, " ").trim();
    const rawPrice = (rows[r][priceIdx] || "").trim();
    if (!name && !rawPrice) continue;
    if (!name) {
      errors.push(`Row ${line}: Area is empty.`);
      continue;
    }
    if (name.length > 120) {
      errors.push(`Row ${line}: Area name is too long.`);
      continue;
    }
    const cleaned = rawPrice.replace(/(rs\.?|pkr)/gi, "").replace(/[,\s]/g, "");
    if (cleaned === "" || !/^\d+(\.\d+)?$/.test(cleaned)) {
      errors.push(`Row ${line}: Delivery Price "${rawPrice}" for "${name}" is not a valid number.`);
      continue;
    }
    const fee = Math.round(Number(cleaned));
    if (fee > 100000) {
      errors.push(`Row ${line}: Delivery Price for "${name}" is unreasonably large.`);
      continue;
    }
    const key = name.toLowerCase();
    if (byKey.has(key)) warnings.push(`"${name}" appears more than once; the last value (Rs. ${fee}) was used.`);
    byKey.set(key, { name, fee });
  }

  const areas = Array.from(byKey.values());
  if (areas.length === 0 && errors.length === 0) errors.push("No areas found in the file.");
  if (areas.length > MAX_DELIVERY_AREAS) errors.push(`Too many areas (max ${MAX_DELIVERY_AREAS}).`);
  return { areas, errors, warnings };
}

function csvCell(v: string | number) {
  const s = String(v);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Serialise areas to the upload format (header: Area,Delivery Price). */
export function areasToCsv(areas: DeliveryArea[]): string {
  return ["Area,Delivery Price", ...areas.map((a) => `${csvCell(a.name)},${a.fee}`)].join("\r\n") + "\r\n";
}
