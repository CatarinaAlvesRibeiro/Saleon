// Conta quantas pessoas estão a ver uma página neste momento (contagem real).
// Cada visitante envia um sinal a cada 45 s com um id aleatório (sem dados pessoais).
// Conta como "a ver" quem enviou sinal nos últimos 90 s.
import { getStore } from "@netlify/blobs";

const JANELA = 90 * 1000;
const PAGINAS = new Set(["academy"]);

export default async (req) => {
  if (req.method !== "POST") return new Response("", { status: 405 });
  let corpo = {};
  try { corpo = await req.json(); } catch {}
  const pagina = String(corpo.pagina || "");
  const id = String(corpo.id || "").slice(0, 40);
  if (!PAGINAS.has(pagina) || !/^[a-z0-9]{8,40}$/.test(id)) return new Response(JSON.stringify({ agora: 0 }), { status: 400 });

  const loja = getStore({ name: "presenca", consistency: "strong" });
  const agora = Date.now();
  const mapa = (await loja.get(pagina, { type: "json" }).catch(() => null)) || {};
  mapa[id] = agora;
  for (const k of Object.keys(mapa)) if (agora - mapa[k] > JANELA) delete mapa[k];
  await loja.setJSON(pagina, mapa).catch(() => {});
  return new Response(JSON.stringify({ agora: Object.keys(mapa).length }), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
};
