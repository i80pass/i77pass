// Homepage direction guide for the searches the homepage earns in
// Search Console ("traffic on 77 south", "77 north", "i77 traffic
// cam", "i77 virginia", "interstate 77"; Dec 5, 2026 pull). The live
// line reads the same VDOT events as the verdict and fails closed: a
// failed read never says a direction is clear. The camera lists come
// from lib/cameras.json (the 511 Virginia registry snapshot), grouped
// by the direction label VDOT gives each camera. Nothing here feeds
// the verdict.
//
// Dormant mode (Tracy, Dec 11, 2026): the homepage no longer renders
// directionSummary (it stays here unused); the FAQs send drivers to
// 511 Virginia for which side is open.

function dirKey(d) {
  const s = String(d || "").toLowerCase();
  if (s.startsWith("north")) return "northbound";
  if (s.startsWith("south")) return "southbound";
  return "unnamed";
}

// One sentence on which direction VDOT's posted events name.
export function directionSummary(corridor) {
  if (!corridor || !corridor.ok || !corridor.combined || !Array.isArray(corridor.combined.events)) {
    return "VDOT did not answer this read, so neither direction of I-77 can be called clear right now. Treat northbound and southbound as unknown until the verdict at the top of this page returns.";
  }
  const events = corridor.combined.events.filter(Boolean);
  if (events.length === 0) {
    return "VDOT posts no events on I-77 between the North Carolina line and Hillsville in either direction on this read.";
  }
  const counts = { northbound: 0, southbound: 0, unnamed: 0 };
  const closures = { northbound: 0, southbound: 0, unnamed: 0 };
  for (const e of events) {
    const k = dirKey(e.direction);
    counts[k] += 1;
    if (e.isFullClosure) closures[k] += 1;
  }
  const part = (k, label) => {
    if (!counts[k]) return null;
    const c = closures[k] ? `, ${closures[k]} of them ${closures[k] === 1 ? "a closure" : "closures"}` : "";
    return `${counts[k]} ${label}${c}`;
  };
  const parts = [part("northbound", "northbound"), part("southbound", "southbound"), part("unnamed", "with no direction named")].filter(Boolean);
  const n = events.length;
  return `VDOT posts ${n} ${n === 1 ? "event" : "events"} on I-77 between the North Carolina line and Hillsville on this read: ${parts.join("; ")}. An event with no direction named counts against both sides here.`;
}

// Registry cameras grouped by VDOT's direction label, in milepost
// order (northbound list climbs, southbound list descends).
export function camerasByDirection(cameras) {
  const list = (cameras || []).slice().sort((a, b) => a.milepost - b.milepost);
  const north = list.filter((c) => dirKey(c.direction) === "northbound");
  const south = list.filter((c) => dirKey(c.direction) === "southbound").reverse();
  const other = list.filter((c) => dirKey(c.direction) === "unnamed");
  return { north, south, other };
}

export const DIRECTION_NOTES = [
  "VDOT posts closures and restrictions for each side of the interstate on 511 Virginia, and writes the side into the route label as I-77N or I-77S. Read the label before you read the rest: a posting on the other side of the median may not touch your trip, and one on your side can stop it.",
  "VDOT labels most of its cameras on this stretch for one side of the road. Before you leave, open the cameras labelled for your side first and the opposite side second: a fog bank sits across both lanes, but a crash, a stalled truck or a lane closure can sit on one side only.",
  "Where each side can leave the interstate: northbound, Exit 1 at Lambsburg (VA 620) is the last exit at the foot of the grade, Exit 8 at Fancy Gap (US 52 and the Blue Ridge Parkway) sits at the top, and Exit 14 at Hillsville (US 58 and US 221) closes out this site's stretch. Southbound the order runs backward: Hillsville, then Fancy Gap at the head of the descent, then Lambsburg at the bottom. Between Exit 1 and Exit 8 there is no exit on either side, so a closure on that seven mile grade leaves no way off until the next exit. That is the run to read on the cameras before committing.",
  "Heading south past milepost 0, I-77 crosses into North Carolina toward the I-74 junction for Mount Airy, then Elkin and Statesville. 511 Virginia stops at the state line; NCDOT posts the North Carolina side on DriveNC, and a southbound trip past the line needs that check too.",
];

export function directionFaqs(groups) {
  return [
    {
      q: "Is I-77 south or north closed in Virginia right now?",
      a: "This site no longer shows a live status for either side. Check 511 Virginia, VDOT's official report, linked at the top of this page; it names the side of each posting as I-77N or I-77S.",
    },
    {
      q: "Which I-77 traffic cams show my side of the road?",
      a: `The 511 Virginia registry lists ${groups.north.length} cameras labelled Northbound and ${groups.south.length} labelled Southbound between the North Carolina line and milepost 15, plus ${groups.other.length} with no side or a median view. The lists on this page put each set in driving order, and every camera links to its own page with the live VDOT still.`,
    },
    {
      q: "Where can I get off I-77 on the Fancy Gap grade?",
      a: "Nowhere between Exit 1 and Exit 8. Lambsburg sits at the bottom and Fancy Gap at the top, about seven miles apart, with no interchange between them in either direction. If 511 Virginia or a camera on that stretch looks wrong, decide at the exit before it: Exit 1 northbound, Exit 8 southbound.",
    },
    {
      q: "Can I watch I-77 traffic live, not just stills?",
      a: `Every one of the ${groups.north.length + groups.south.length + groups.other.length} cameras in the registry snapshot also carries a VDOT video stream on 511 Virginia. This site shows the published still on each camera page, which loads quickly on a weak mobile signal; use the stream when you want to watch traffic move, the still when you only need to know whether the frame is clear or white with fog.`,
    },
  ];
}
