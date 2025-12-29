# SOC Platform

Plateforme de Security Operations Center avec Machine Learning

## 🏗️ Architecture

```
soc-platform/
├── backend/          # API Flask
│   ├── models/       # Modèles ML (.pkl)
│   ├── routes/       # Routes API
│   └── services/     # Logique métier
├── frontend/         # Application React
│   └── src/
│       ├── pages/    # Pages principales
│       └── components/
└── scripts/          # Scripts de lancement
```

## 🚀 Installation

Le projet a été installé automatiquement !

## 📦 Démarrage

### Option 1: Tout démarrer en même temps
```powershell
.\start-all.ps1
```

### Option 2: Démarrage manuel

**Backend:**
```powershell
.\start-backend.ps1
```

**Frontend:**
```powershell
.\start-frontend.ps1
```

## 🌐 URLs

- **Backend API:** http://127.0.0.1:5000
- **Frontend:** http://localhost:3000
- **API Docs:** http://127.0.0.1:5000/api/soc

## 📝 Configuration

### Ajouter vos modèles ML

Placez vos fichiers .pkl dans:
```
backend/models/
├── soc_rf_model.pkl
├── soc_scaler.pkl
└── encoders.pkl
```

### Modifier l'API

Éditez les fichiers dans:
- `backend/routes/soc_routes.py`
- `backend/services/model_service.py`

## 🎯 Fonctionnalités

- ✅ Dashboard SOC avec alertes en temps réel
- ✅ Prédiction ML d'alertes
- ✅ Calcul CVSS v3.1
- ✅ Mapping MITRE ATT&CK
- ✅ Mode Analyste L1/L2
- ✅ Interface dark mode professionnelle

## 🔧 Technologies

- **Backend:** Flask, scikit-learn, pandas
- **Frontend:** React, Tailwind CSS, Lucide Icons
- **ML:** RandomForest, Scalers, Encoders

## 📞 Support

Pour toute question, consultez la documentation dans les dossiers backend/ et frontend/
