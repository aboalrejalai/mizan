export type Billing = "postpaid" | "prepaid";
export type Service = "home" | "mobile";
export type PersonaKind = "postpaid" | "prepaid" | "remote";

export interface Operator {
  nameAr: string;
  nameEn: string;
}

export interface Point {
  x: number;
  y: number;
}

export interface Tower extends Point {
  id: string;
  cableId: string;
}

export interface Cable {
  id: string;
  /** SVG path in the 1000×600 map space */
  path: string;
  /** where the digger cuts this cable */
  cutAt: Point;
}

export interface Line extends Point {
  id: string;
  /** masked number shown on screens, e.g. 05•• ••• 412 */
  masked: string;
  billing: Billing;
  service: Service;
  towerId: string;
  /** monthly fee in SAR (postpaid) or package price (prepaid) */
  monthlyFee: number;
  /** prepaid only: validity end, minutes after story start */
  validityEndMin?: number;
  /** story-time starts (ISO) of earlier outages on this line, for the repeat counter */
  pastOutages: string[];
  persona?: PersonaKind;
}

export interface World {
  operator: Operator;
  area: { nameAr: string; nameEn: string };
  /** story day the outage happens on, ISO date */
  storyDate: string;
  towers: Tower[];
  cables: Cable[];
  lines: Line[];
}
