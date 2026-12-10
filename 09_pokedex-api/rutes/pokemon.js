import { Router } from "express";
import { error } from "../errors.js";
import { llistar, obtenir, perTipus } from "../pokeapi.js";

export const rutesPokemon = Router();

// Llegeix un enter de req.query; si no hi és, el valor per defecte
function llegirEnter(valor, perDefecte, min, max, nom) {
  if (valor === undefined) return perDefecte;
  const n = Number(valor);
  if (!Number.isInteger(n) || n < min || n > max) {
    throw error(400, `${nom} ha de ser un enter entre ${min} i ${max}`);
  }
  return n;
}

// GET /pokemon?limit=20&offset=0 · ve fet
rutesPokemon.get("/", async (req, res) => {
  const limit = llegirEnter(req.query.limit, 20, 1, 50, "limit");
  const offset = llegirEnter(req.query.offset, 0, 0, 100000, "offset");

  // TODO Pas 2: si arriba ?tipus=fire, respon amb
  //   { tipus, total, limit, offset, resultats } només amb els d'aquest tipus
  const { tipus } = req.query;
  if (tipus !== undefined) {
    // 1. ?tipus=fire&tipus=water arriba com una llista: error(400, "Només un tipus alhora")
    if (Array.isArray(tipus))
      throw error(400, "Només un tipus alhora");
    // 2. ?tipus= arriba buit: error(400, "Cal indicar un tipus")
    if (tipus.trim() === "")
      throw error(400, "Cal indicar un tipus");
    // 3. const tots = await perTipus(tipus.toLowerCase());
    const tots = await perTipus(tipus.toLowerCase());
    // 4. return res.json({ tipus: tipus.toLowerCase(), total: tots.length, limit, offset,
    //                      resultats: tots.slice(offset, offset + limit) });
    return res.json({
      tipus: tipus.toLowerCase(), 
      total: tots.length, 
      limit, offset,
      resultats: tots.slice(offset, offset + limit)
    });
  }

  const { total, resultats } = await llistar(limit, offset);
  res.json({ total, limit, offset, resultats });
});

// TODO Pas 1: GET /pokemon/:nom (pikachu, Pikachu o 25) → el Pokémon simplificat
rutesPokemon.get("/:nom", async (req, res) => {
  const pSimple = await obtenir(req.params.nom);  
  res.json(pSimple);
});