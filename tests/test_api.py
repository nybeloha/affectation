import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

# ─── Tests /health ───

def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"

# ─── Tests /solve mode min ───

def test_solve_min():
    response = client.post("/solve", json={
        "matrice": [[4,1,3],[2,0,5],[3,2,2]],
        "mode": "min"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["mode"] == "min"
    assert data["cout_total"] == 5.0
    assert len(data["affectations"]) == 3

def test_solve_max():
    response = client.post("/solve", json={
        "matrice": [[4,1,3],[2,0,5],[3,2,2]],
        "mode": "max"
    })
    assert response.status_code == 200
    data = response.json()
    assert data["mode"] == "max"
    assert data["cout_total"] == 11.0

# ─── Tests erreurs ───

def test_mode_invalide():
    response = client.post("/solve", json={
        "matrice": [[1,2],[3,4]],
        "mode": "moyenne"  # invalide
    })
    assert response.status_code == 422

def test_matrice_non_carree():
    response = client.post("/solve", json={
        "matrice": [[1,2,3],[4,5,6]],
        "mode": "min"
    })
    assert response.status_code == 422

def test_matrice_trop_petite():
    response = client.post("/solve", json={
        "matrice": [[42]],
        "mode": "min"
    })
    assert response.status_code == 422

def test_matrice_grandes_valeurs():
    response = client.post("/solve", json={
        "matrice": [[999,1],[1,999]],
        "mode": "min"
    })
    assert response.status_code == 200
    assert response.json()["cout_total"] == 2.0

def test_valeurs_negatives():
    response = client.post("/solve", json={
        "matrice": [[-1,-2],[-3,-4]],
        "mode": "min"
    })
    assert response.status_code == 200
    # -2 + -3 = -5 est le minimum
    assert response.json()["cout_total"] == -5.0