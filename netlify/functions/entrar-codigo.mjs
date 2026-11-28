// Entrada na área de membro com email + código de acesso.
// Funciona sem envio de email: a SALE.ON entrega o código ao cliente quando
// aprova o acesso. No site só fica guardado o hash do código (scrypt).
import { getStore } from "@netlify/blobs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { scryptSync, timingSafeEqual, randomUUID } from "node:crypto";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const clientes = JSON.parse(readFileSync(path.join(aqui, "_dados", "clientes-aprovados.json"), "utf8"));

const ERRO = { ok: false, erro: "Email ou código de acesso incorretos." };
const json = (corpo, status = 200) => new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
const espera = (ms) => new Promise((r) => setTimeout(r, ms));

function codigoCerto(codigo, guardado) {
  if (!guardado || !guardado.includes(":")) return false;
  const [sal, hash] = guardado.split(":");
  const esperado = Buffer.from(hash, "hex");
  const calculado = scryptSync(codigo, sal, esperado.length);
  return calculado.length === esperado.length && timingSafeEqual(calculado, esperado);
}

export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  let email = "", codigo = "";
  try {
    const body = await req.json();
    email = String(body.email || "").trim().toLowerCase();
    codigo = String(body.codigo || "").trim().toUpperCase().replace(/\s+/g, "");
  } catch {
    return json({ ok: false, erro: "Pedido inválido." }, 400);
  }
  if (codigo && !codigo.includes("-") && codigo.length === 8) codigo = `${codigo.slice(0, 4)}-${codigo.slice(4)}`;

  const cliente = clientes.clientes.find((c) => c.email.toLowerCase() === email);
  const certo = cliente ? codigoCerto(codigo, cliente.codigoHash) : (codigoCerto(codigo, "00:00"), false);
  if (!certo) { await espera(800); return json(ERRO, 401); }

  const sessao = randomUUID().replace(/-/g, "") + randomUUID().replace(/-/g, "");
  const sessoes = getStore({ name: "membro-sessoes", consistency: "strong" });
  await sessoes.setJSON(sessao, { email: cliente.email, salao: cliente.salao, criado: Date.now() });
  return json({ ok: true, sessao, email: cliente.email, salao: cliente.salao });
};
