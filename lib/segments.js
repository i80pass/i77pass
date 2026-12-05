// The three I-77 segments on the Fancy Gap corridor, south to
// north: the North Carolina line to Hillsville, Virginia.
// Virginia numbers I-77 from the North Carolina line, so the
// climb starts at milepost 0 and the summit country around
// Fancy Gap sits near mileposts 7 to 9. Exits on this stretch:
// Exit 1 (Lambsburg), Exit 8 (Fancy Gap, US 52 and the Blue
// Ridge Parkway), Exit 14 (Hillsville and Galax, US 58 and
// US 221). Elevations: the road leaves the North Carolina line
// near 1,400 feet and tops out near 2,800 feet on the Blue
// Ridge plateau. Editorial copy is original to this site,
// written from the corridor research (the market gate audit of
// Nov 25, 2026, in the project research notes).

export const SEGMENTS = [
  {
    key: 1,
    slug: "state-line-to-lambsburg",
    name: "North Carolina Line to Lambsburg",
    shortName: "State Line to Lambsburg",
    roadName: "Interstate 77 from the North Carolina line to Lambsburg",
    state: "VA",
    mpFrom: 0,
    mpTo: 4.5,
    mpLabel: "Virginia mileposts 0 to 4.5",
    latMin: -Infinity,
    elevFromFt: 1400,
    elevToFt: 1900,
    elevFromLabel: "The North Carolina line, about 1,400 ft",
    elevToLabel: "Lambsburg, about 1,900 ft",
    towns: ["Cana, VA"],
    junctions: [
      { label: "North Carolina state line", mp: 0, note: "Milepost 0. Southbound, the road drops into North Carolina toward Mount Airy and I-74; northbound, the Fancy Gap climb begins here." },
      { label: "Lambsburg, VA 620", mp: 1, note: "Exit 1, the first Virginia exit and the last easy turn back before the grade steepens." },
    ],
    intro:
      "The foot of the Fancy Gap climb: the state line, Lambsburg, and the first miles of the grade where the mountain weather starts.",
    sections: [
      {
        h: "Where the climb begins",
        body: "Interstate 77 crosses from North Carolina into Virginia at the foot of the Blue Ridge escarpment and starts climbing almost at once. The first miles look gentle from the windshield, a wide interstate rolling through the Cana and Lambsburg farmland, but the grade is already working, and it keeps climbing to Fancy Gap near milepost 8. Trucks that will be crawling at the summit are still at full speed here, and the speed difference that defines this mountain starts building on this segment.",
      },
      {
        h: "The last easy decision",
        body: "Exit 1 at Lambsburg is the last exit before the climb. The next exit north is Exit 8 at Fancy Gap. Check the summit cameras near mileposts 7 to 9 before you pass Exit 1. The cameras on this segment show only the foot of the climb, about 1,400 feet up, and Fancy Gap sits near 2,800 feet.",
      },
      {
        h: "Variable speed signs ahead",
        body: "VDOT runs variable speed limit signs on the climb. The posted speed can drop on the upper mountain while this segment still shows the normal limit. The number on the sign is the legal limit, so drive to the sign, not to the sky at the state line.",
      },
    ],
    faqs: [
      {
        q: "How long is the Fancy Gap climb?",
        a: "From milepost 0 at the North Carolina line to Exit 8 at Fancy Gap, about 8 miles by the exit numbers. Our segment records put the road near 1,400 feet at the line and near 2,800 feet at Fancy Gap. The full corridor on this site runs 15 miles to Hillsville.",
      },
      {
        q: "What is the first exit in Virginia on I-77?",
        a: "Exit 1, Lambsburg. The next exit north is Exit 8 at Fancy Gap, so decisions about the climb are best made at or before Exit 1.",
      },
      {
        q: "How do I check Fancy Gap fog from the state line?",
        a: "Open the summit cameras near mileposts 7 to 9 on this page. The cameras at the state line show the foot of the climb, about 1,400 feet up, while Fancy Gap sits near 2,800 feet.",
      },
      {
        q: "Are there cameras on this segment?",
        a: "Yes. VDOT cameras stand at mileposts 0.1, 0.6, 1.9, 2.7, 3.3, 3.4, and 4.3 on this segment, published by VDOT through 511 Virginia and listed on this page, each with its own camera page.",
      },
    ],
  },
  {
    key: 2,
    slug: "lambsburg-to-fancy-gap",
    name: "Lambsburg to Fancy Gap",
    shortName: "Lambsburg to Fancy Gap",
    roadName: "Interstate 77 from Lambsburg to Fancy Gap",
    state: "VA",
    mpFrom: 4.5,
    mpTo: 9,
    mpLabel: "Virginia mileposts 4.5 to 9",
    latMin: 36.622,
    elevFromFt: 1900,
    elevToFt: 2800,
    elevFromLabel: "Lambsburg, about 1,900 ft",
    elevToLabel: "Fancy Gap, about 2,800 ft",
    towns: ["Fancy Gap, VA"],
    junctions: [
      { label: "Fancy Gap, US 52 and the Blue Ridge Parkway", mp: 8, note: "Exit 8. US 52, the old Fancy Gap Highway, and the Blue Ridge Parkway crossing near Parkway milepost 199.5. The summit exit and the corridor's main services stop." },
    ],
    intro:
      "The heart of the climb: the variable speed signs, the densest camera coverage on the corridor, and the Fancy Gap exit at the top.",
    sections: [
      {
        h: "Fog and the 2013 pileup",
        body: "On March 31, 2013, 95 vehicles were involved in 17 separate crashes within about a one mile span of I-77 near Fancy Gap, in fog, as Virginia State Police reported the next day. Three people died. VDOT runs a variable speed limit system on the climb that lowers the posted speed when visibility drops. When the cameras on this page show white, the speed on those signs is the limit.",
      },
      {
        h: "Trucks, grades, and the speed split",
        body: "Trucks and cars share this climb. Loaded trucks slow on the grade northbound, while cars hold interstate speed, so watch for slow trucks ahead. Southbound, this segment is the descent from Fancy Gap, near 2,800 feet, to Lambsburg, near 1,900 feet.",
      },
      {
        h: "Exit 8 at Fancy Gap",
        body: "Exit 8 puts you at Fancy Gap itself: US 52, the Blue Ridge Parkway crossing, fuel and food. When the verdict or the cameras show trouble on the climb, Exit 8 is where you can get off and wait, and US 52 is a slow surface route down to Cana or up to Hillsville. If the verdict at the top of this page shows this segment restricted, Exit 8 is the place to act on it from either direction.",
      },
    ],
    faqs: [
      {
        q: "Is there fog at Fancy Gap right now?",
        a: "The verdict at the top of this page and the cameras on this segment are the live answer. The verdict reads the events VDOT posts to 511 Virginia for I-77, and the cameras show what the road looks like at each milepost.",
      },
      {
        q: "What is the variable speed limit on the climb?",
        a: "VDOT operates a variable speed limit system on this segment that lowers the posted speed when fog or other conditions cut visibility. The signs on the road are the legal limit and the best single signal of what VDOT is seeing on the mountain.",
      },
      {
        q: "What happened at Fancy Gap in 2013?",
        a: "On March 31, 2013, 95 vehicles were involved in 17 separate crashes within about a one mile span of I-77 near Fancy Gap, in fog, as Virginia State Police reported the next day. Three people died.",
      },
      {
        q: "Are there cameras on the steepest part of the climb?",
        a: "Yes. VDOT cameras stand at mileposts 4.9, 5.3, 5.7, 6.2, 6.6, 7.5, and 8.7 on this segment, the densest coverage on the corridor, published by VDOT through 511 Virginia and listed on this page.",
      },
    ],
  },
  {
    key: 3,
    slug: "fancy-gap-to-hillsville",
    name: "Fancy Gap to Hillsville",
    shortName: "Fancy Gap to Hillsville",
    roadName: "Interstate 77 from Fancy Gap to Hillsville",
    state: "VA",
    mpFrom: 9,
    mpTo: 15,
    mpLabel: "Virginia mileposts 9 to 15",
    latMin: 36.68,
    elevFromFt: 2800,
    elevToFt: 2506,
    elevFromLabel: "Fancy Gap, about 2,800 ft",
    elevToLabel: "Hillsville, about 2,506 ft",
    towns: ["Fancy Gap, VA", "Hillsville, VA", "Galax, VA"],
    junctions: [
      { label: "Fancy Gap, US 52 and the Blue Ridge Parkway", mp: 8, note: "Exit 8, the south end of this segment." },
      { label: "Hillsville and Galax, US 58 and US 221", mp: 14, note: "Exit 14. Hillsville, the Carroll County seat, is just east; US 58 west runs to Galax. Fuel, food and lodging are here." },
    ],
    intro:
      "Across the top: the Blue Ridge plateau run from the summit to Hillsville, where plateau weather replaces escarpment weather.",
    sections: [
      {
        h: "On top of the Blue Ridge",
        body: "North of Exit 8 the interstate leaves the escarpment edge and runs across the Blue Ridge plateau, at about 2,500 to 2,800 feet in our segment records, against about 1,400 feet at the North Carolina line. Check this segment's own cameras: what you saw on the climb does not tell you what is here.",
      },
      {
        h: "Hillsville, the corridor's supply town",
        body: "Exit 14 serves Hillsville, the Carroll County seat, with fuel, food and lodging just off the interstate. For northbound drivers it is the first town of any size since Mount Airy; for southbound drivers it is the last stop before the descent, and the right place to check the summit cameras and the verdict one more time before committing to the climb down. US 58 west from Exit 14 runs to Galax.",
      },
      {
        h: "The winter segment",
        body: "Virginia has no chain control system on I-77, so winter here runs on VDOT advisories, plow and treatment reports, and restrictions posted event by event; the restrictions page on this site explains how to read them. When the forecast and the cameras disagree, go by the stricter of the two.",
      },
    ],
    faqs: [
      {
        q: "How far is Fancy Gap from Hillsville on I-77?",
        a: "About six miles by the exit numbers, from Exit 8 at Fancy Gap to Exit 14 at Hillsville.",
      },
      {
        q: "Where are full services on this corridor?",
        a: "Hillsville, at Exit 14: fuel, food and lodging. Fancy Gap at Exit 8 has fuel and food. Inside the climb between Exit 1 and Exit 8 there are no services on the interstate.",
      },
      {
        q: "Does it snow on the Fancy Gap to Hillsville segment?",
        a: "It can. This segment sits at about 2,500 to 2,800 feet, against about 1,400 feet at the North Carolina line. Check its cameras and the verdict before you drive it in winter.",
      },
      {
        q: "Are there cameras between Fancy Gap and Hillsville?",
        a: "Yes. VDOT cameras stand at mileposts 9.7, 10.2, 11.1, 12.0, 12.6, 13.2, 13.7, and 15.0 on this segment, published by VDOT through 511 Virginia and listed on this page.",
      },
    ],
  },
];

// Segment assignment for feed events and cameras, by latitude.
// The corridor runs south to north, so latitude is the honest
// axis: the state line is near 36.56 and Hillsville near 36.76.
// Segments are listed south to north with rising latMin bounds;
// an event belongs to the first segment whose latMin it sits
// south of (below), checked from the north end down.
export function segmentForLat(lat) {
  if (lat == null) return null;
  for (let i = SEGMENTS.length - 1; i >= 0; i--) {
    if (lat >= SEGMENTS[i].latMin) return SEGMENTS[i];
  }
  return SEGMENTS[0];
}

// Segment assignment by Virginia milepost, the axis VDOT's own
// event postings use (the mrm field on 511 Virginia records).
export function segmentForMilepost(mp) {
  if (mp == null || !Number.isFinite(mp)) return null;
  for (const s of SEGMENTS) {
    if (mp >= s.mpFrom && mp < s.mpTo) return s;
  }
  return mp >= SEGMENTS[SEGMENTS.length - 1].mpTo ? SEGMENTS[SEGMENTS.length - 1] : SEGMENTS[0];
}

// Segment assignment for a span (part 2 segment audit, Nov 25,
// 2026): every segment whose latitude band the span from latA to
// latB overlaps. Segment bands run from each segment's latMin to
// the next segment's latMin (the northernmost band is open ended).
// A VDOT event that carries both ends of its extent (coords1 and
// coords2) belongs to every segment its span crosses, not only
// the segment of its first point: the single point rule is the
// i40pass gorge defect class, where a span event geocoded at one
// endpoint posted its closure to the neighboring segment and the
// segment it actually covered read OPEN.
export function segmentsForLatSpan(latA, latB) {
  const a = latA != null && Number.isFinite(latA) ? latA : null;
  const b = latB != null && Number.isFinite(latB) ? latB : a;
  if (a == null || b == null) return [];
  const lo = Math.min(a, b);
  const hi = Math.max(a, b);
  const out = [];
  for (let i = 0; i < SEGMENTS.length; i++) {
    const bandLo = SEGMENTS[i].latMin;
    const bandHi = i + 1 < SEGMENTS.length ? SEGMENTS[i + 1].latMin : Infinity;
    if (lo < bandHi && hi >= bandLo) out.push(SEGMENTS[i]);
  }
  return out;
}

export function getSegment(slug) {
  return SEGMENTS.find((s) => s.slug === slug) || null;
}
