import { Router } from "express";
import { obtenir } from "../pokeapi.js";
import { error } from "../errors.js";

export const rutesPreferits = Router();

// TODO Pas 4: una llista en memòria (es buida cada cop que reinicies el servidor)
const preferits = [];

// TODO Pas 4: GET /preferits → { total, preferits }
rutesPreferits.get("/", async (req, res) => {
    const total = preferits.length;
    res.json({total, preferits});
});

// TODO Pas 4: POST /preferits amb { "nom": "pikachu" }
//   201 amb { id, nom, tipus, imatge, afegit }
//   400 si no hi ha nom · 404 si no existeix · 409 si ja hi és
// Recorda muntar aquest router a app.js i afegir express.json()
rutesPreferits.post("/", async (req, res) => {
    const nom = req.body?.nom ?? "";
    if (!nom.trim())
        throw error(400, `Cal el nom del Pokémon`);
    const nou = await obtenir(nom); // l'error 404 ho gestiona obtenir()
    if (preferits.some((p) => p.nom === nou.nom)) {
        throw error(409, `${nom} ja és als preferits`)
    }
    preferits.push(nou);
    req.log.info({ pokemon: nou.nom }, "preferit afegit");
    res.status(201).json({
        id: nou.id,
        nom: nou.nom,
        tipus: nou.tipus,
        imatge: nou.imatge,
        afegit: new Date().toISOString()
    });
});