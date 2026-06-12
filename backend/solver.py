import numpy as np
from scipy.optimize import linear_sum_assignment

def resoudre_affectation(matrice: list[list[float]], mode: str = "min") -> dict:
    mat = np.array(matrice, dtype=float)

    if mat.ndim != 2 or mat.shape[0] != mat.shape[1]:
        raise ValueError("La matrice doit être carrée (n x n)")

    if mode == "max":
        mat_calcul = mat.max() - mat
    else:
        mat_calcul = mat

    lignes, colonnes = linear_sum_assignment(mat_calcul)

    affectations = []
    cout_total = 0.0
    for agent, tache in zip(lignes, colonnes):
        valeur = matrice[agent][tache]
        cout_total += valeur
        affectations.append({
            "agent": int(agent),
            "tache": int(tache),
            "valeur": valeur
        })

    return {
        "mode": mode,
        "affectations": affectations,
        "cout_total": round(cout_total, 4)
    }


def resoudre_avec_etapes(matrice: list[list[float]], mode: str = "min") -> dict:
    """Résout et retourne les étapes pédagogiques de l'algorithme hongrois."""
    mat = np.array(matrice, dtype=float)
    n = mat.shape[0]
    etapes = []

    # ── Étape 0 : matrice initiale ──
    etapes.append({
        "numero": 1,
        "titre": "Matrice initiale",
        "description": "Voici la matrice de coûts saisie. Chaque cellule représente le coût d'affecter l'agent i à la tâche j.",
        "matrice": mat.tolist()
    })

    # ── Étape 1 : inversion si max ──
    if mode == "max":
        max_val = mat.max()
        mat_travail = max_val - mat
        etapes.append({
            "numero": 2,
            "titre": "Conversion pour maximisation",
            "description": f"Pour maximiser, on soustrait chaque valeur au maximum ({max_val}). Cela transforme le problème en minimisation.",
            "matrice": mat_travail.tolist()
        })
    else:
        mat_travail = mat.copy()

    # ── Étape 2 : réduction des lignes ──
    mat_ligne = mat_travail.copy()
    mins_lignes = mat_ligne.min(axis=1)
    mat_ligne = mat_ligne - mins_lignes[:, np.newaxis]
    etapes.append({
        "numero": 3 if mode == "max" else 2,
        "titre": "Réduction des lignes",
        "description": f"On soustrait le minimum de chaque ligne : {[round(float(m), 2) for m in mins_lignes]}. Chaque ligne contient maintenant au moins un zéro.",
        "matrice": mat_ligne.tolist()
    })

    # ── Étape 3 : réduction des colonnes ──
    mat_col = mat_ligne.copy()
    mins_cols = mat_col.min(axis=0)
    mat_col = mat_col - mins_cols[np.newaxis, :]
    etapes.append({
        "numero": 4 if mode == "max" else 3,
        "titre": "Réduction des colonnes",
        "description": f"On soustrait le minimum de chaque colonne : {[round(float(m), 2) for m in mins_cols]}. La matrice réduite est prête pour l'assignation.",
        "matrice": mat_col.tolist()
    })

    # ── Étape 4 : solution optimale ──
    lignes_idx, cols_idx = linear_sum_assignment(mat_travail)
    affectations = []
    cout_total = 0.0
    for agent, tache in zip(lignes_idx, cols_idx):
        valeur = float(matrice[agent][tache])
        cout_total += valeur
        affectations.append({"agent": int(agent), "tache": int(tache), "valeur": valeur})

    etapes.append({
        "numero": 5 if mode == "max" else 4,
        "titre": "Affectation optimale (Algorithme Hongrois)",
        "description": f"L'algorithme hongrois sélectionne les zéros indépendants. Le coût total {'minimal' if mode == 'min' else 'maximal'} est {round(cout_total, 4)}.",
        "matrice": matrice,
        "affectations": affectations
    })

    return {
        "mode": mode,
        "affectations": affectations,
        "cout_total": round(cout_total, 4),
        "etapes": etapes
    }