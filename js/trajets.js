// Recherche de trajet vers le lycée : on tape sa commune, même avec une faute.
// Pour ajouter une ligne : complétez LIGNES. Pour ajouter une commune : complétez COMMUNES.
(function () {
  const champ = document.querySelector("#commune");
  const zone = document.querySelector("#trajets");
  if (!champ) return;

  const horaires = (n) =>
    "https://www.services.jvmalin.fr/fr/horaires/R%C3%A9mi%2041/BUS/ligne/" + n + "/direction/OUTWARD/REMI41:Line:" + n + ":LOC";
  const LYCEE = "Descendez à l’arrêt « Lycée Claude de France ».";

  const LIGNES = {
    4: { nom: "Car, ligne 4", trajet: "Blois, Cour-Cheverny, Romorantin", arrivee: LYCEE, lien: horaires(4) },
    54: { nom: "Car, ligne 54", trajet: "Blois, Contres, Romorantin", arrivee: LYCEE, lien: horaires(54) },
    429: { nom: "Car, ligne 429", trajet: "Lamotte-Beuvron, Nouan-le-Fuzelier, Romorantin", arrivee: LYCEE, lien: horaires(429) },
    430: { nom: "Car, ligne 430", trajet: "Thésée, Saint-Aignan, Romorantin", arrivee: LYCEE, lien: horaires(430) },
    431: {
      nom: "Car, ligne 431",
      trajet: "Vierzon, Villefranche-sur-Cher, Romorantin",
      arrivee: "Descendez à la gare de Romorantin. La ligne 4 va ensuite jusqu’au lycée.",
      lien: horaires(431),
    },
    train: {
      nom: "Train du Blanc-Argent",
      trajet: "Salbris, Romorantin, Valençay",
      arrivee:
        "Certains trains s’arrêtent à Faubourg d’Orléans, la gare la plus pratique pour le lycée. Les autres vont à Romorantin-Blanc-Argent.",
      lien: "https://www.ter.sncf.com/centre-val-de-loire/tarifs-cartes/ligne_du_blanc_argent",
    },
  };

  // [commune, lignes, autres noms possibles]
  const COMMUNES = [
    ["Blois", [4, 54]],
    ["Vineuil", [4, 54]],
    ["Cellettes", [4]],
    ["Cour-Cheverny", [4]],
    ["Cheverny", [4]],
    ["Fontaines-en-Sologne", [4]],
    ["Mur-de-Sologne", [4, 54]],
    ["Pruniers-en-Sologne", [4, 54, 430, "train"]],
    ["Fresnes", [54]],
    ["Le Controis-en-Sologne", [54], ["Contres", "Controis"]],
    ["Soings-en-Sologne", [54]],
    ["Lamotte-Beuvron", [429], ["La Motte-Beuvron"]],
    ["Nouan-le-Fuzelier", [429]],
    ["Thésée", [430], ["Thésée-la-Romaine"]],
    ["Saint-Aignan", [430], ["Saint-Aignan-sur-Cher"]],
    ["Noyers-sur-Cher", [430]],
    ["Selles-sur-Cher", [430]],
    ["Gièvres", [430, "train"]],
    ["Vierzon", [431]],
    ["Méry-sur-Cher", [431]],
    ["Thénioux", [431]],
    ["Châtres-sur-Cher", [431]],
    ["Mennetou-sur-Cher", [431]],
    ["Langon-sur-Cher", [431]],
    ["Villefranche-sur-Cher", [431]],
    ["Salbris", ["train"]],
    ["La Ferté-Imbault", ["train"]],
    ["Selles-Saint-Denis", ["train"]],
    ["Loreux", ["train"]],
    ["Villeherviers", ["train"]],
    ["Chabris", ["train"]],
    ["Val-Fouzon", ["train"], ["Varennes-sur-Fouzon"]],
    ["Valençay", ["train"]],
    ["Romorantin-Lanthenay", "ville", ["Romo", "Lanthenay"]],
    // Communes voisines sans ligne régulière directe trouvée
    ...(
      "Millançay,Vernou-en-Sologne,Marcilly-en-Gault,Neung-sur-Beuvron,Saint-Viâtre,Villeny,Theillay,Courmemin,Lassay-sur-Croisne," +
      "Gy-en-Sologne,Billy,Veilleins,La Ferté-Beauharnais,Dhuizon,Saint-Loup,Maray,Saint-Julien-sur-Cher,Chémery,Meusnes,Souesmes," +
      "Pierrefitte-sur-Sauldre,La Marolle-en-Sologne,Montrieux-en-Sologne,Yvoy-le-Marron,Chaumont-sur-Tharonne,Vouzon,Souvigny-en-Sologne"
    )
      .split(",")
      .map((nom) => [nom, []]),
  ];

  // "St Aignan" et "saint-aignan" deviennent tous les deux "saintaignan"
  function simplifier(texte) {
    return texte
      .toLowerCase()
      .replace(/œ/g, "oe")
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z]+/g, " ")
      .replace(/\bst\b/g, "saint")
      .replace(/\bs\b/g, "sur")
      .replace(/ /g, "");
  }

  // Distance de Levenshtein : nombre de lettres à ajouter, retirer, changer ou inverser
  function distance(a, b) {
    const t = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) t[0][j] = j;
    for (let i = 1; i <= a.length; i++) {
      for (let j = 1; j <= b.length; j++) {
        const cout = a[i - 1] === b[j - 1] ? 0 : 1;
        t[i][j] = Math.min(t[i - 1][j] + 1, t[i][j - 1] + 1, t[i - 1][j - 1] + cout);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) t[i][j] = Math.min(t[i][j], t[i - 2][j - 2] + 1);
      }
    }
    return t[a.length][b.length];
  }

  // Compare aussi avec le début du nom : "menetou" doit trouver "Mennetou-sur-Cher"
  function ecart(q, cle) {
    let mieux = distance(q, cle);
    if (q.length >= 5) {
      for (let n = q.length - 1; n <= q.length + 1 && n < cle.length; n++) {
        mieux = Math.min(mieux, distance(q, cle.slice(0, n)) + 0.5);
      }
    }
    return mieux;
  }

  const index = COMMUNES.map(([nom, lignes, autres = []]) => {
    const cles = [nom, ...autres].map(simplifier);
    // "ferteimbault" doit aussi trouver "La Ferté-Imbault"
    cles.slice().forEach((c) => /^(la|le)(ferte|controis|marolle)/.test(c) && cles.push(c.slice(2)));
    return { nom, lignes, cles };
  });

  function chercher(saisie) {
    const q = simplifier(saisie);
    if (q.length < 3) return null;

    const exact = index.filter((c) => c.cles.includes(q));
    if (exact.length) return { sur: true, communes: exact };
    const debut = index.filter((c) => c.cles.some((k) => k.startsWith(q)));
    if (debut.length) return { sur: true, communes: debut.slice(0, 4) };

    // Plus le mot est long, plus on accepte de fautes
    const marge = q.length <= 4 ? 1 : q.length <= 8 ? 2 : 3;
    const notes = index.map((c) => ({ c, n: Math.min(...c.cles.map((k) => ecart(q, k))) }));
    const mieux = Math.min(...notes.map((x) => x.n));
    if (mieux > marge) return { sur: false, communes: [] };
    return {
      sur: false,
      communes: notes
        .filter((x) => x.n === mieux)
        .map((x) => x.c)
        .slice(0, 3),
    };
  }

  function ajouter(parent, balise, texte, classe) {
    const e = document.createElement(balise);
    if (texte) e.textContent = texte;
    if (classe) e.className = classe;
    parent.append(e);
    return e;
  }

  function afficher() {
    zone.textContent = "";
    const saisie = champ.value.trim();
    const r = chercher(saisie);
    if (!r) return;

    if (r.communes.length === 0) {
      ajouter(
        zone,
        "p",
        "Nous ne connaissons pas de ligne pour « " +
          saisie +
          " ». Vérifiez le nom, ou cherchez votre trajet sur le site de Rémi.",
      );
      return;
    }
    if (!r.sur) ajouter(zone, "p", "Pas de résultat exact pour « " + saisie + " ». Vouliez-vous dire :");

    r.communes.forEach((commune) => {
      const bloc = ajouter(zone, "div", "", "trajet");
      ajouter(bloc, "h4", commune.nom);
      if (commune.lignes === "ville") {
        ajouter(bloc, "p", "Le lycée est dans votre ville, avenue de Paris. La ligne 4 passe à la gare puis devant le lycée.");
        return;
      }
      if (commune.lignes.length === 0) {
        ajouter(
          bloc,
          "p",
          "Nous n’avons pas trouvé de ligne régulière directe. Un car scolaire passe peut-être dans votre commune : vérifiez sur le site de Rémi.",
        );
        return;
      }
      commune.lignes.forEach((id) => {
        const ligne = LIGNES[id];
        const p = ajouter(bloc, "p");
        ajouter(p, "b", ligne.nom);
        p.append(" (" + ligne.trajet + "). " + ligne.arrivee + " ");
        const lien = ajouter(p, "a", "Voir les horaires");
        lien.href = ligne.lien;
        lien.target = "_blank";
        lien.rel = "noopener";
      });
    });
  }

  champ.addEventListener("input", afficher);
  champ.form.addEventListener("submit", (e) => {
    e.preventDefault();
    afficher();
  });
})();
