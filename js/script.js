// Script du site. Chaque fonction s'occupe d'une seule chose
// et ne fait rien si la page ne contient pas l'élément concerné.

// Raccourci : renvoie un tableau des éléments trouvés
function tous(selecteur) {
  return Array.from(document.querySelectorAll(selecteur));
}

// 1. Menu sur téléphone : le bouton ouvre et ferme la navigation
function activerMenu() {
  const bouton = document.querySelector(".mb");
  const menu = document.querySelector("#nav");
  bouton.addEventListener("click", () => {
    const ouvert = menu.classList.toggle("open");
    bouton.setAttribute("aria-expanded", ouvert);
  });
}

// 2. Formations : affiche le niveau écrit dans l'adresse
//    Exemple : formations.html#bts-sio
function activerOnglets() {
  const panneaux = tous(".tab");
  if (panneaux.length === 0) return;

  function afficher() {
    let niveau = location.hash.slice(1);
    const existe = panneaux.some((p) => p.dataset.panel === niveau);
    if (!existe) niveau = "seconde";

    panneaux.forEach((p) => p.classList.toggle("on", p.dataset.panel === niveau));

    tous(".tabs a").forEach((lien) => {
      if (lien.dataset.tab === niveau) {
        lien.setAttribute("aria-current", "true");
        // Sur téléphone, fait défiler la barre jusqu'à l'onglet actif
        const barre = lien.parentNode;
        barre.scrollLeft = lien.offsetLeft - barre.offsetLeft - 20;
      } else {
        lien.removeAttribute("aria-current");
      }
    });
  }

  window.addEventListener("hashchange", afficher);
  afficher();
}

// Transforme 29.5 en "29 h 30"
function enHeures(nombre) {
  const heures = Math.floor(nombre);
  const minutes = Math.round((nombre - heures) * 60);
  return heures + " h" + (minutes > 0 ? " " + minutes : "");
}

// 3. Première générale : calcule les heures selon les spécialités cochées
function activerSpecialites() {
  const cases = tous(".picker input");
  if (cases.length === 0) return;

  const HEURES_COMMUNES = 16;
  const HEURES_PAR_SPECIALITE = 4;
  const HEURES_MATHS = 1.5;
  const MAXIMUM = 3;
  const reste = ["trois spécialités", "deux spécialités", "une spécialité"];

  function calculer() {
    const nombre = cases.filter((c) => c.checked).length;

    // Une fois trois spécialités cochées, on bloque les autres
    cases.forEach((c) => {
      c.disabled = nombre >= MAXIMUM && !c.checked;
    });

    let total = HEURES_COMMUNES + HEURES_PAR_SPECIALITE * nombre;
    let message = "par semaine pour l’instant. Il reste " + reste[nombre] + " à choisir.";

    if (nombre === MAXIMUM) {
      message = "de cours par semaine, hors option.";

      // Sans la spécialité maths, 1 h 30 de maths s'ajoute aux cours communs
      const avecMaths = cases.some((c) => c.checked && c.value === "Mathématiques");
      if (!avecMaths) {
        total += HEURES_MATHS;
        message = "de cours par semaine, dont 1 h 30 de maths obligatoire. Hors option.";
      }
    }

    document.querySelector("#tot").textContent = enHeures(total);
    document.querySelector("#totmsg").textContent = message;
  }

  cases.forEach((c) => c.addEventListener("change", calculer));
}

// 4. Actualités : les boutons filtrent les articles par thème
function activerFiltres() {
  const boutons = tous(".filt button");
  boutons.forEach((bouton) => {
    bouton.addEventListener("click", () => {
      boutons.forEach((b) => b.setAttribute("aria-pressed", b === bouton));
      tous(".news li").forEach((article) => {
        article.hidden = bouton.value !== "tout" && article.dataset.c !== bouton.value;
      });
    });
  });
}

// 5. Vacances et Parcoursup : met en jaune la prochaine date
//    et affiche le nombre de jours restants
function activerDates() {
  const UN_JOUR = 24 * 60 * 60 * 1000;
  const m = new Date();
  const aujourdhui = Date.UTC(m.getFullYear(), m.getMonth(), m.getDate()) / UN_JOUR;

  tous(".dates, .steps").forEach((liste) => {
    const vacances = liste.classList.contains("dates");
    let trouve = false;

    Array.from(liste.children).forEach((element) => {
      const debut = Date.parse(element.dataset.start) / UN_JOUR;
      const fin = Date.parse(element.dataset.end) / UN_JOUR;

      // Pour les vacances, la date de fin est le jour de la reprise
      const passe = vacances ? fin <= aujourdhui : fin < aujourdhui;
      if (passe) {
        element.classList.add("past");
        return;
      }
      if (trouve) return;
      trouve = true;

      const jours = debut - aujourdhui;
      let texte = "En ce moment";
      if (jours === 0) texte = "Aujourd’hui";
      if (jours === 1) texte = "Demain";
      if (jours > 1) texte = "Dans " + jours + " jours";

      const etiquette = element.querySelector(".when");
      etiquette.textContent = texte;
      etiquette.hidden = false;
      element.classList.add("next");
    });
  });
}

activerMenu();
activerOnglets();
activerSpecialites();
activerFiltres();
activerDates();
