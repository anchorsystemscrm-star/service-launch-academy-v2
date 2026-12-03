export const dynamic = "force-dynamic";

// Checkout stays unavailable until subscription fulfillment and account linkage are ready.
export function GET() {
  return Response.json(
    { error: "Subscription purchase is currently unavailable." },
    { status: 503, headers: { "Cache-Control": "no-store" } }
  );
}
