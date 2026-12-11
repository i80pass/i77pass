// Dormant mode (Tracy, Dec 11, 2026; pass-network-ops/DORMANT.md):
// this site no longer reads or serves a live I-77 road status, so this
// route is retired. It answers 410 Gone with no-store and points to the
// official VDOT report, 511 Virginia.

const OFFICIAL = "https://511.vdot.virginia.gov/";

export function GET() {
  return Response.json({ retired: true, official: OFFICIAL }, { status: 410, headers: { "Cache-Control": "no-store" } });
}
