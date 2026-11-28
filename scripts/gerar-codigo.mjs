// Gera um código de acesso para um cliente aprovado da área de membro.
// Uso: node scripts/gerar-codigo.mjs
// Copia o "codigoHash" para a entrada do cliente em
// netlify/functions/_dados/clientes-aprovados.json e envia o código ao cliente.
// O código em si nunca fica guardado no site, só o hash.
import { randomBytes, scryptSync } from "node:crypto";

const ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sem 0/O/1/I para evitar confusões
const bytes = randomBytes(8);
let corpo = "";
for (const b of bytes) corpo += ALFABETO[b % ALFABETO.length];
const codigo = `${corpo.slice(0, 4)}-${corpo.slice(4, 8)}`;

const sal = randomBytes(16).toString("hex");
const hash = scryptSync(codigo, sal, 32).toString("hex");

console.log("Código (enviar ao cliente):", codigo);
console.log("codigoHash (colar no JSON):", `${sal}:${hash}`);
