# SOC Platform - Backend

## Installation

```bash
cd backend
pip install -r requirements.txt
```

## Lancer le serveur

```bash
python app.py
```

Le serveur démarre sur http://127.0.0.1:5000

## Endpoints

- POST /api/soc/predict - Prédiction d'alertes
- POST /api/soc/cvss - Calcul CVSS
- GET /api/soc/mitre - Techniques MITRE ATT&CK

## Modèles ML

Placez vos modèles .pkl dans le dossier models/
