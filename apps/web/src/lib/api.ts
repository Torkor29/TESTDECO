export const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";
export async function getJson(path: string) { const r = await fetch(`${apiUrl}${path}`, { cache: "no-store" }); return r.json(); }
