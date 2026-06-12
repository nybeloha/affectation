from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from backend.solver import resoudre_affectation
from backend.solver import resoudre_affectation, resoudre_avec_etapes

app = FastAPI(
    title="API Affectation Optimale",
    description="Résolution du problème d'affectation par l'algorithme hongrois",
    version="1.0.0"
)

# Autoriser les requêtes depuis le frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Modèles de données ───

class RequeteAffectation(BaseModel):
    matrice: list[list[float]]
    mode: str = "min"

    @field_validator("mode")
    @classmethod
    def mode_valide(cls, v):
        if v not in ("min", "max"):
            raise ValueError("Le mode doit être 'min' ou 'max'")
        return v

    @field_validator("matrice")
    @classmethod
    def matrice_valide(cls, v):
        if len(v) < 2:
            raise ValueError("La matrice doit avoir au moins 2 lignes")
        n = len(v)
        for ligne in v:
            if len(ligne) != n:
                raise ValueError("La matrice doit être carrée (n x n)")
        return v

class ResultatAffectation(BaseModel):
    mode: str
    cout_total: float
    affectations: list[dict]

# ─── Endpoints ───

@app.get("/health")
def health():
    return {"status": "ok", "message": "API opérationnelle"}

@app.post("/solve", response_model=ResultatAffectation)
def resoudre(requete: RequeteAffectation):
    resultat = resoudre_affectation(requete.matrice, requete.mode)
    return resultat

class ResultatAvecEtapes(BaseModel):
    mode: str
    cout_total: float
    affectations: list[dict]
    etapes: list[dict]

@app.post("/solve/pedagogique", response_model=ResultatAvecEtapes)
def resoudre_pedagogique(requete: RequeteAffectation):
    resultat = resoudre_avec_etapes(requete.matrice, requete.mode)
    return resultat