import assert from "node:assert/strict";
import { test } from "node:test";
import { createLeadSchema } from "./lead.schema.js";

const valid = {
  ref: "KG-261026-AB12", nombre: "Ana", empresa: "X", cargo: "Compras", correo: "ANA@Example.com",
  tel: "300 123 4567", etapa: "Licitación", auth: true, producto: "Kinguard EI 60", ficha: "ficha",
  seleccion: { mk: "co", sector: "gen", ess: false, app: "door", rating: "60", crit: "EI", w: 600, h: 900, n: 1 }
};

test("acepta una solicitud válida y normaliza el correo", () => {
  const r = createLeadSchema.parse(valid);
  assert.equal(r.correo, "ana@example.com");
  assert.equal(r.seleccion.rating, 60);
  assert.equal(r.ciudad, null);
});

test("rechaza sin autorización de datos", () => {
  assert.equal(createLeadSchema.safeParse({ ...valid, auth: false }).success, false);
});

test("rechaza celular con menos de 7 dígitos", () => {
  assert.equal(createLeadSchema.safeParse({ ...valid, tel: "12-34" }).success, false);
});

test("rechaza bots que llenan el campo trampa", () => {
  assert.equal(createLeadSchema.safeParse({ ...valid, website: "http://spam" }).success, false);
});
