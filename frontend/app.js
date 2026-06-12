const API = "http://127.0.0.1:8000";
let modeActuel = "min";

// ─── Initialisation ───

document.getElementById("btn-generer").addEventListener("click", genererGrille);
document.getElementById("btn-aleatoire").addEventListener("click", remplirAleatoire);
document.getElementById("btn-resoudre").addEventListener("click", resoudre);

genererGrille(); // afficher une grille 3x3 au démarrage

// ─── Génération de la grille ───

function genererGrille() {
  const n = parseInt(document.getElementById("taille").value);
  if (n < 2 || n > 10) return alert("Taille entre 2 et 10 svp.");

  const container = document.getElementById("grille-container");
  const table = document.createElement("table");
  table.className = "grille";

  for (let i = 0; i < n; i++) {
    const tr = document.createElement("tr");
    for (let j = 0; j < n; j++) {
      const td = document.createElement("td");
      const input = document.createElement("input");
      input.type = "number";
      input.id = `cell-${i}-${j}`;
      input.value = 0;
      td.appendChild(input);
      tr.appendChild(td);
    }
    table.appendChild(tr);
  }
  container.innerHTML = "";
  container.appendChild(table);
  viderResultat();
}

function remplirAleatoire() {
  const n = parseInt(document.getElementById("taille").value);
  genererGrille();
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      document.getElementById(`cell-${i}-${j}`).value = Math.floor(Math.random() * 20) + 1;
    }
  }
}

// ─── Mode min/max ───

function setMode(mode) {
  modeActuel = mode;
  document.getElementById("btn-min").classList.toggle("active", mode === "min");
  document.getElementById("btn-max").classList.toggle("active", mode === "max");
}

// ─── Résolution ───

async function resoudre() {
  const n = parseInt(document.getElementById("taille").value);
  const matrice = [];

  for (let i = 0; i < n; i++) {
    const ligne = [];
    for (let j = 0; j < n; j++) {
      const val = parseFloat(document.getElementById(`cell-${i}-${j}`).value);
      if (isNaN(val)) return afficherErreur("Toutes les cellules doivent contenir un nombre.");
      ligne.push(val);
    }
    matrice.push(ligne);
  }

  const btn = document.getElementById("btn-resoudre");
  btn.textContent = "Calcul en cours…";
  btn.disabled = true;

  try {
    const response = await fetch(`${API}/solve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matrice, mode: modeActuel })
    });

    const data = await response.json();

    if (!response.ok) {
      afficherErreur("Erreur : " + (data.detail?.[0]?.msg || JSON.stringify(data.detail)));
    } else {
      afficherResultat(data, n);
      surlignerCellules(data.affectations);
      dessinerGraphe(data.affectations, n);
    }
  } catch (e) {
    afficherErreur("Impossible de contacter l'API. Vérifiez que le serveur est lancé.");
  }

  btn.textContent = "Résoudre";
  btn.disabled = false;
}

// ─── Affichage du résultat ───

function afficherResultat(data, n) {
  const container = document.getElementById("resultat-container");

  const label = data.mode === "min" ? "Coût minimal" : "Gain maximal";
  let html = `<div class="cout-total">
    <span class="mode-label">${label}</span>
    <span>${data.cout_total}</span>
  </div>`;
  html += `<ul class="affectations-list">`;

  for (const a of data.affectations) {
    html += `<li>
      Agent <strong>${a.agent + 1}</strong> → Tâche <strong>${a.tache + 1}</strong>
      <span class="valeur">${a.valeur}</span>
    </li>`;
  }
  html += `</ul>`;
  container.innerHTML = html;
}

function afficherErreur(msg) {
  document.getElementById("resultat-container").innerHTML = `<div class="erreur">${msg}</div>`;
}

function viderResultat() {
  document.getElementById("resultat-container").innerHTML =
    `<p class="placeholder">Saisissez une matrice et cliquez sur Résoudre.</p>`;
  document.getElementById("graphe").innerHTML = "";
}

function surlignerCellules(affectations) {
  // Retirer anciens surlignages
  document.querySelectorAll(".selectionne").forEach(el => el.classList.remove("selectionne"));
  for (const a of affectations) {
    const input = document.getElementById(`cell-${a.agent}-${a.tache}`);
    if (input) input.classList.add("selectionne");
  }
}

// ─── Graphe bipartite SVG ───

function dessinerGraphe(affectations, n) {
  const svg = document.getElementById("graphe");
  const W = svg.clientWidth || 400;
  const H = Math.max(300, n * 60 + 60);
  svg.setAttribute("height", H);

  const marge = 70;
  const espacement = (H - 2 * marge) / Math.max(n - 1, 1);

  let contenu = "";

  const agents = Array.from({ length: n }, (_, i) => ({ x: marge, y: marge + i * espacement }));
  const taches = Array.from({ length: n }, (_, i) => ({ x: W - marge, y: marge + i * espacement }));

  // ── Arêtes ──
  // ── Arêtes ──
  for (const a of affectations) {
    const ag = agents[a.agent];
    const ta = taches[a.tache];

    // Ligne
    contenu += `<line x1="${ag.x}" y1="${ag.y}" x2="${ta.x}" y2="${ta.y}"
      stroke="#2563eb" stroke-width="2" stroke-opacity="0.5"/>`;

    // Étiquette collée au nœud agent (x fixe, y = position de l'agent)
    // → jamais de chevauchement car chaque agent a sa propre ligne verticale
    const ex = ag.x + 30;
    const ey = ag.y - 8;

    contenu += `<rect x="${ex - 2}" y="${ey - 11}"
      width="28" height="18" rx="5"
      fill="white" stroke="#bfdbfe" stroke-width="1" fill-opacity="0.95"/>`;

    contenu += `<text x="${ex + 12}" y="${ey + 4}"
      text-anchor="middle" font-size="11"
      fill="#1d4ed8" font-weight="700">${a.valeur}</text>`;
  }

  // ── Nœuds agents ──
  for (let i = 0; i < n; i++) {
    const { x, y } = agents[i];
    contenu += `<circle cx="${x}" cy="${y}" r="20" fill="#1e3a5f"/>`;
    contenu += `<text x="${x}" y="${y + 5}" text-anchor="middle"
      fill="white" font-size="12" font-weight="700">A${i + 1}</text>`;
  }

  // ── Nœuds tâches ──
  for (let i = 0; i < n; i++) {
    const { x, y } = taches[i];
    contenu += `<circle cx="${x}" cy="${y}" r="20" fill="#2563eb"/>`;
    contenu += `<text x="${x}" y="${y + 5}" text-anchor="middle"
      fill="white" font-size="12" font-weight="700">T${i + 1}</text>`;
  }

  // ── Légendes ──
  contenu += `<text x="${marge}" y="22" text-anchor="middle"
    font-size="11" fill="#64748b" font-weight="600">Agents</text>`;
  contenu += `<text x="${W - marge}" y="22" text-anchor="middle"
    font-size="11" fill="#64748b" font-weight="600">Tâches</text>`;

  svg.innerHTML = `
    <defs>
      <filter id="ombre">
        <feDropShadow dx="0" dy="2" stdDeviation="3"
          flood-color="#0f172a" flood-opacity="0.15"/>
      </filter>
    </defs>
    ${contenu}`;
}

// ─── Mode pédagogique ───

async function modePedagogique() {
  const n = parseInt(document.getElementById("taille").value);
  const matrice = [];

  for (let i = 0; i < n; i++) {
    const ligne = [];
    for (let j = 0; j < n; j++) {
      const val = parseFloat(document.getElementById(`cell-${i}-${j}`).value);
      if (isNaN(val)) return afficherErreur("Remplissez toutes les cellules d'abord.");
      ligne.push(val);
    }
    matrice.push(ligne);
  }

  try {
    const response = await fetch(`${API}/solve/pedagogique`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ matrice, mode: modeActuel })
    });
    const data = await response.json();
    afficherEtapes(data.etapes);
  } catch (e) {
    afficherErreur("Impossible de contacter l'API.");
  }
}

function afficherEtapes(etapes) {
  const section = document.getElementById("panel-pedagogique");
  const container = document.getElementById("etapes-container");

  let html = `<div class="etapes-scroll">`;

  for (const etape of etapes) {
    const affectations = etape.affectations || [];
    const setAff = new Set(affectations.map(a => `${a.agent}-${a.tache}`));

    html += `<div class="etape-card">
      <div class="etape-num">ÉTAPE ${etape.numero}</div>
      <h3>${etape.titre}</h3>
      <p>${etape.description}</p>
      <table class="mini-matrice">`;

    for (let i = 0; i < etape.matrice.length; i++) {
      html += "<tr>";
      for (let j = 0; j < etape.matrice[i].length; j++) {
        const val = typeof etape.matrice[i][j] === "number"
          ? Math.round(etape.matrice[i][j] * 100) / 100
          : etape.matrice[i][j];
        const classe = setAff.has(`${i}-${j}`) ? "affecte" : "";
        html += `<td class="${classe}">${val}</td>`;
      }
      html += "</tr>";
    }

    html += `</table></div>`;
  }

  html += `</div>`;
  container.innerHTML = html;
  section.style.display = "block";
  section.scrollIntoView({ behavior: "smooth" });
}

function fermerPedagogique() {
  document.getElementById("panel-pedagogique").style.display = "none";
}
