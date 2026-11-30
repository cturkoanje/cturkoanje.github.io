// whereisct.com doesn't send CORS headers, so the page reads it through here
const API = "https://whereisct.com/api";

async function get(path) {
    const res = await fetch(API + path, { cf: { cacheTtl: 60 } });
    if (!res.ok) throw new Error(`${path} ${res.status}`);
    return res.json();
}

// collapse the stop-by-stop timeline into one row per trip
function trips(items, limit = 4) {
    const now = Date.now();
    const out = [];
    for (const stop of items) {
        if (stop.type !== "stop" || new Date(stop.end || stop.start) < now) continue;
        let trip = out.find(t => t.name === stop.subtitle);
        if (!trip) {
            if (out.length === limit) break;
            trip = { name: stop.subtitle, start: stop.start, places: [] };
            out.push(trip);
        }
        trip.end = stop.end || stop.start;
        if (!trip.places.includes(stop.title)) trip.places.push(stop.title);
    }
    return out;
}

export async function onRequestGet() {
    const headers = { "content-type": "application/json", "cache-control": "public, max-age=60" };
    try {
        const [now, timeline] = await Promise.all([
            get("/now"),
            get("/travel/timeline").catch(() => ({ items: [] })),
        ]);
        return new Response(JSON.stringify({
            city: now.current?.title ?? null,
            seen: now.current?.lastPing ?? null,
            trips: trips(timeline.items || []),
        }), { headers });
    } catch {
        return new Response(JSON.stringify({ city: null, trips: [] }), { status: 502, headers });
    }
}
