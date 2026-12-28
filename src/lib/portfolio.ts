/**
 * Websites and software built by CreateVerse. This one list feeds /portfolio, the web development page,
 * the CRM and ERP page, the home page and /llms.txt.
 *
 * Pictures live in public/portfolio:
 *   websites   {slug}-computer.webp (1200 x 4500, the real site from top to bottom), {slug}-phone.webp (600 wide),
 *              {slug}-strip.webp (the same at 480 wide),
 *              {slug}-1.webp and {slug}-2.webp (small pieces cut out of the site that float beside it)
 *   software   {slug}.webp (1600 x 1000), always from a practice company, never from a customer's account
 */
export interface Theme {
  /** Backdrop, text and highlight, taken from the project's own colours. */
  bg: string;
  ink: string;
  accent: string;
}

/** A part of the software screen that flies into place. Position in a 960 x 600 picture, then where it starts from. */
export interface Piece {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Start offset (vw, vh), turn (degrees) and when it leaves (0 to 1). */
  from: [dx: number, dy: number, turn: number, delay: number];
}

export interface Project {
  slug: string;
  name: string;
  /** For the small menu under the showcase. */
  short: string;
  kind: string;
  desc: string;
  url: string;
  /** Three things to notice, lit one after another while scrolling. */
  points: [string, string, string];
  theme: Theme;
  /** Software only: colour behind the pieces, and the pieces. */
  screen?: string;
  pieces?: Piece[];
}

export const websites: Project[] = [
  {
    slug: "reliant",
    name: "Reliant Corporate Advisors",
    short: "Reliant",
    kind: "Company Secretary firm, Noida Extension",
    desc: "Company law is hard to read. This website makes it easy to pick the right service and ask for help.",
    url: "https://www.reliantcorpadvisors.in",
    points: ["Every service on its own card", "A calendar of filing dates", "One tap to plan a consultation"],
    theme: { bg: "#DFE8FA", ink: "#1C2238", accent: "#5B34B5" },
  },
  {
    slug: "shivam-communication",
    name: "Shivam Communication",
    short: "Shivam",
    kind: "Mobile and electronics store, Karnal",
    desc: "A whole showroom on one page: new phones, second-hand iPhones, TVs and washing machines.",
    url: "https://www.shivamcommunicationkarnal.com",
    points: ["Search, brands and bank offers", "Second-hand iPhones with battery health", "WhatsApp button on every product"],
    theme: { bg: "#131316", ink: "#FFFFFF", accent: "#FF5CB0" },
  },
  {
    slug: "presence-badhao",
    name: "Presence Badhao",
    short: "Presence Badhao",
    kind: "Political campaign management",
    desc: "Scroll, and an unknown candidate becomes the leader the whole seat knows. The website is the pitch.",
    url: "https://www.presencebadhao.com",
    points: ["A story drawn for this brand", "A crowd that grows as you scroll", "Every campaign service explained"],
    theme: { bg: "#E3D6BC", ink: "#231B11", accent: "#9A3D1C" },
  },
  {
    slug: "ghargharana",
    name: "GharGharana",
    short: "GharGharana",
    kind: "Property listing website",
    desc: "Buyers see plots on a live map, open each builder's projects and save the ones they like.",
    url: "https://ghargharana.com",
    points: ["Plots, villas and apartments", "Every property on a live map", "A page for each builder"],
    theme: { bg: "#66131F", ink: "#FFF5E6", accent: "#E9C584" },
  },
  {
    slug: "ravensaa-interior",
    name: "Ravensaa Interior",
    short: "Ravensaa",
    kind: "Luxury carved furniture",
    desc: "Big photographs, quiet words. The furniture does the talking and the enquiry button is never far.",
    url: "https://www.ravensaainterior.com",
    points: ["A full-screen royal opening", "Sofas, beds, tables and chairs", "Videos from the workshop"],
    theme: { bg: "#EFE6D8", ink: "#33120F", accent: "#6B1A22" },
  },
];

export const software: Project[] = [
  {
    slug: "ghargharana-crm",
    name: "GharGharana CRM",
    short: "CRM",
    kind: "CRM for builders and property brokers",
    desc: "Enquiries from many sources land in one place, go to the right salesperson and are followed up until the booking.",
    url: "https://erp.createverse.in",
    points: ["Every project and its leads", "Who has not been called yet", "Units booked and money received"],
    theme: { bg: "#0E1B3D", ink: "#FFFFFF", accent: "#7CC4F5" },
    screen: "#FCFCFD",
    pieces: [
      { x: 0, y: 0, w: 157, h: 600, from: [-46, 0, -5, 0] },
      { x: 157, y: 40, w: 803, h: 60, from: [0, -60, 3, 0.04] },
      { x: 172, y: 101, w: 773, h: 46, from: [50, -30, 8, 0.1] },
      { x: 172, y: 150, w: 256, h: 226, from: [-34, 44, -16, 0.14] },
      { x: 430, y: 150, w: 257, h: 226, from: [4, -78, 9, 0.2] },
      { x: 689, y: 150, w: 257, h: 226, from: [40, 34, 18, 0.17] },
      { x: 172, y: 378, w: 193, h: 80, from: [-52, 10, -22, 0.26] },
      { x: 366, y: 378, w: 191, h: 80, from: [-10, 62, 14, 0.3] },
      { x: 559, y: 378, w: 192, h: 80, from: [16, 70, -12, 0.33] },
      { x: 752, y: 378, w: 194, h: 80, from: [48, -20, 20, 0.28] },
      { x: 172, y: 459, w: 774, h: 141, from: [6, 74, -4, 0.38] },
    ],
  },
  {
    slug: "createverse-billing",
    name: "CreateVerse Billing",
    short: "Billing",
    kind: "GST billing and accounts",
    desc: "Make a bill, record a payment and see who still owes you. The GST figures are ready when the return is due.",
    url: "https://billing.createverse.in",
    points: ["A GST bill in a few taps", "Who owes you, and how much", "Sales against spending, month by month"],
    theme: { bg: "#8A3F1E", ink: "#FFF6EA", accent: "#FFD79A" },
    screen: "#F1EBE0",
    pieces: [
      { x: 0, y: 0, w: 171, h: 600, from: [-46, 0, 5, 0] },
      { x: 185, y: 12, w: 110, h: 44, from: [-6, -50, -12, 0.05] },
      { x: 191, y: 60, w: 749, h: 121, from: [46, -46, 9, 0.08] },
      { x: 191, y: 187, w: 183, h: 126, from: [-44, 30, -20, 0.14] },
      { x: 379, y: 187, w: 184, h: 126, from: [-8, -72, 12, 0.18] },
      { x: 568, y: 187, w: 183, h: 126, from: [12, 66, -14, 0.22] },
      { x: 757, y: 187, w: 183, h: 126, from: [46, -8, 24, 0.16] },
      { x: 191, y: 320, w: 245, h: 60, from: [-50, 26, 16, 0.28] },
      { x: 442, y: 320, w: 246, h: 60, from: [20, -70, -18, 0.31] },
      { x: 191, y: 387, w: 497, h: 213, from: [-30, 70, -8, 0.36] },
      { x: 695, y: 387, w: 245, h: 125, from: [50, 20, 15, 0.34] },
      { x: 695, y: 519, w: 245, h: 81, from: [36, 60, -12, 0.4] },
    ],
  },
];

/** The three on the home page. */
export const featuredWebsites = websites.slice(0, 3);
export const projectImage = (p: Project) => (p.pieces ? `/portfolio/${p.slug}.webp` : `/portfolio/${p.slug}-computer.webp`);
export const projectDomain = (p: Project) => p.url.replace(/^https:\/\/(www\.)?/, "");
