import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css'; // ← OBLIGATOIRE

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);


async function sendPredictionRequest(featuresData) {
    const url = "http://127.0.0.1:5000/api/soc/predict";

    // Exemple de données que votre modèle attend
    // À adapter selon les colonnes utilisées lors de l'entraînement de votre modèle
    const payload = {
        model_type: "soc_rf_model", // Optionnel car vous avez mis une valeur par défaut
        features: featuresData 
    };

    try {
        const response = await fetch(url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json" // Très important pour Flask
            },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            throw new Error(`Erreur HTTP: ${response.status}`);
        }

        const result = await response.json();
        console.log("🔍 Résultat de la prédiction :", result);
        return result;

    } catch (error) {
        console.error("❌ Erreur lors de la prédiction :", error);
    }
}

// Exemple d'utilisation (avec des fausses données pour tester)
const testFeatures = [0.5, 12, 3306, 1]; // Remplacez par vos vraies features
sendPredictionRequest(testFeatures);