// Devolve os preços dos Welcome Boxes apenas a clientes com sessão válida na área de cliente.
// Os preços não estão no HTML público: o site pede-os aqui depois de o cliente entrar.
import { getStore } from "@netlify/blobs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const dados = JSON.parse(readFileSync(path.join(aqui, "_dados", "precos-kits.json"), "utf8"));
const json = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json", "Cache-Control": "private, no-store" } });

export default async (req) => {
  const token = new URL(req.url).searchParams.get("s") || "";
  if (!token) return json({ ok: false }, 401);
  const sessoes = getStore({ name: "membro-sessoes", consistency: "strong" });
  const sessao = await sessoes.get(token, { type: "json" }).catch(() => null);
  if (!sessao) return json({ ok: false }, 401);
  return json({ ok: true, kits: dados.kits });
};
