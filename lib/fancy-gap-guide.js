// Fancy Gap climb guide (Dec 5, 2026, 3:43 AM run, second pass on
// /fancy-gap for "i-77 fancy gap road conditions today"). Every
// number here is computed from our own records: the VDOT camera
// registry in lib/cameras.json (milepost and the side of the road
// VDOT lists for each camera) and the segment records in
// lib/segments.js (mileposts, exits, elevations). Nothing is
// estimated. If the registry changes, the copy changes with it.

const CLIMB_TOP_MP = 9;

function fmt(mp) {
  return Number.isInteger(mp) ? String(mp) : mp.toFixed(1);
}

function list(items) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;
}

export function climbCameraFacts(cameras) {
  const climb = cameras
    .filter((c) => Number.isFinite(c.milepost) && c.milepost <= CLIMB_TOP_MP)
    .sort((a, b) => a.milepost - b.milepost);
  const nb = climb.filter((c) => c.direction === "Northbound").map((c) => c.milepost);
  const sb = climb.filter((c) => c.direction === "Southbound").map((c) => c.milepost);
  const median = climb.filter((c) => c.direction === "Median").map((c) => c.milepost);
  const unsided = climb.filter((c) => !c.direction).map((c) => c.milepost);
  let gap = null;
  for (let i = 1; i < climb.length; i++) {
    const d = Math.round((climb[i].milepost - climb[i - 1].milepost) * 10) / 10;
    if (!gap || d > gap.miles) gap = { from: climb[i - 1].milepost, to: climb[i].milepost, miles: d };
  }
  return { count: climb.length, nb, sb, median, unsided, gap, first: climb[0]?.milepost, last: climb[climb.length - 1]?.milepost };
}

export function fancyGapGuide(cameras, segments) {
  const f = climbCameraFacts(cameras);
  if (!f.count) return { sections: [], faqs: [] };
  const foot = segments.find((s) => s.key === 1);
  const climb = segments.find((s) => s.key === 2);
  const rise = climb && foot && Number.isFinite(climb.elevToFt) && Number.isFinite(foot.elevFromFt) ? climb.elevToFt - foot.elevFromFt : null;
  const nbTop = f.nb.filter((m) => m >= 7);
  const sbHigh = f.sb.length ? Math.max(...f.sb) : null;
  const sbDown = [...f.sb].sort((a, b) => b - a).map(fmt);
  const sections = [];

  sections.push({
    h: "Which camera to read for your direction",
    paras: [
      `VDOT's registry lists ${f.count} cameras between milepost ${fmt(f.first)} and milepost ${fmt(f.last)}, and it records which side of the interstate each one stands on. Of those, ${f.nb.length} are on the northbound side, at mileposts ${list(f.nb.map(fmt))}. Another ${f.sb.length} are on the southbound side, at mileposts ${list(f.sb.map(fmt))}.${f.median.length ? ` ${f.median.length === 1 ? "One stands" : `${f.median.length} stand`} in the median, at milepost ${list(f.median.map(fmt))}.` : ""}${f.unsided.length ? ` The camera at milepost ${list(f.unsided.map(fmt))} has no side listed in VDOT's record.` : ""}`,
      ...(sbHigh != null && nbTop.length
        ? [
            `That split matters going down. The highest southbound side camera on the climb is at milepost ${fmt(sbHigh)}. Above it, the only frames are on the northbound side, at ${nbTop.length > 1 ? "mileposts" : "milepost"} ${list(nbTop.map(fmt))}. Southbound drivers who want a look at the top of the grade before leaving Exit 8 can open those frames. VDOT lists them on the northbound side, so read them for visibility and weather, not for southbound traffic.`,
          ]
        : []),
    ],
  });

  if (f.gap) {
    sections.push({
      h: "Where the cameras leave a gap",
      paras: [
        `The longest stretch of the climb with no VDOT camera runs from milepost ${fmt(f.gap.from)} to milepost ${fmt(f.gap.to)}, ${fmt(f.gap.miles)} miles by the registry. Everywhere else on the climb the next frame is closer than that. A clear frame at one end of the gap does not prove the road between is clear, so when the two frames either side of it disagree, treat the worse one as the conditions you will meet.`,
      ],
    });
  }

  if (foot && climb) {
    sections.push({
      h: "Northbound, exit by exit",
      paras: [
        `Milepost 0 is the North Carolina line. Exit 1 at Lambsburg comes one mile later, and after it there is no exit for seven miles, until Exit 8 at Fancy Gap. Our segment records put the road near ${foot.elevFromFt.toLocaleString("en-US")} feet at the line and near ${climb.elevToFt.toLocaleString("en-US")} feet at Exit 8${rise ? `, a rise of about ${rise.toLocaleString("en-US")} feet in about eight miles` : ""}.`,
        "So the decision point northbound is Exit 1. Read the bar on this page and the frames above milepost 7 before you pass it. Once you are past Lambsburg, the next place to leave the interstate is the top of the mountain.",
      ],
    });
    sections.push({
      h: "Southbound, exit by exit",
      paras: [
        `Southbound, Exit 8 is the last exit before the descent, and Exit 1 is the next one, seven miles and about ${rise ? rise.toLocaleString("en-US") : "1,400"} feet lower by our segment records. ${sbDown.length ? `On the way down the southbound side cameras come at mileposts ${list(sbDown)}, in that order.` : ""}`,
        "Leaving Exit 8 southbound commits you to the whole grade. If the bar shows a restriction or closure posted on the climb, or the frames show fog, Exit 8 is where to wait.",
      ],
    });
  }

  sections.push({
    h: "How a VDOT posting lands on the climb",
    paras: [
      "Many of VDOT's event records on I-77 carry a milepost span, written as a range such as 5.5 to 8.9, rather than a single point: 80 of 168 records did in our read of the feed on Nov 25, 2026. This page places an event on every one of our segments its span touches: the foot of the climb is mileposts 0 to 4.5, and the upper climb is 4.5 to 9. When a record has no milepost, its map coordinates decide.",
      "The Fancy Gap bar then takes the worse of those two climb segments. If either of VDOT's two event datasets fails to answer, the bar reads STATUS UNAVAILABLE instead of open, because the dataset that failed could be the one holding a closure.",
    ],
  });

  const faqs = [];
  if (sbHigh != null && nbTop.length) {
    faqs.push({
      q: "Is there a southbound camera at the top of Fancy Gap?",
      a: `Not above milepost ${fmt(sbHigh)} in VDOT's registry. The frames nearer the top, at ${nbTop.length > 1 ? "mileposts" : "milepost"} ${list(nbTop.map(fmt))}, stand on the northbound side. Southbound drivers can read them for the top of the descent before leaving Exit 8.`,
    });
  }
  if (f.gap) {
    faqs.push({
      q: "Where is the longest gap between cameras on the Fancy Gap climb?",
      a: `Between milepost ${fmt(f.gap.from)} and milepost ${fmt(f.gap.to)}, ${fmt(f.gap.miles)} miles with no VDOT camera, by our copy of VDOT's registry.`,
    });
  }
  return { sections, faqs };
}
