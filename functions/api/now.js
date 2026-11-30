// whereisct.com doesn't send CORS headers, so the page reads it through here
export async function onRequestGet() {
    const headers = { "content-type": "application/json", "cache-control": "public, max-age=60" };
    try {
        const res = await fetch("https://whereisct.com/api/now", { cf: { cacheTtl: 60 } });
        if (!res.ok) throw new Error(res.status);
        const { current, next } = await res.json();
        return new Response(JSON.stringify({
            city: current?.title ?? null,
            next: next ? { place: next.title, when: next.detail } : null,
        }), { headers });
    } catch {
        return new Response(JSON.stringify({ city: null, next: null }), { status: 502, headers });
    }
}
