import pytest
from backend.solver import resoudre_affectation

# Matrice exemple :
# Agent 0 → Tâche 0 coûte 4, Tâche 1 coûte 1, Tâche 2 coûte 3
# Agent 1 → Tâche 0 coûte 2, Tâche 1 coûte 0, Tâche 2 coûte 5
# Agent 2 → Tâche 0 coûte 3, Tâche 1 coûte 2, Tâche 2 coûte 2

MATRICE = [
    [4, 1, 3],
    [2, 0, 5],
    [3, 2, 2]
]

def test_minimum():
    resultat = resoudre_affectation(MATRICE, mode="min")
    assert resultat["mode"] == "min"
    assert resultat["cout_total"] == 5.0  # solution réelle : 3 + 0 + 2
    assert len(resultat["affectations"]) == 3

def test_maximum():
    resultat = resoudre_affectation(MATRICE, mode="max")
    assert resultat["mode"] == "max"
    assert resultat["cout_total"] == 11.0  # solution réelle : 4 + 5 + 2
    assert len(resultat["affectations"]) == 3

def test_matrice_non_carree():
    with pytest.raises(ValueError):
        resoudre_affectation([[1, 2], [3, 4], [5, 6]])

def test_matrice_1x1():
    resultat = resoudre_affectation([[7]])
    assert resultat["cout_total"] == 7.0