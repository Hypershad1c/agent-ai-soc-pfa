import logging
from flask import Flask, jsonify
from flask_cors import CORS
# Import direct si les fichiers sont dans le même dossier
from soc_routes import soc_bp

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

def create_app():
    app = Flask(__name__)

    # -----------------------------------------------------------
    # ⚡ CONFIGURATION CORS CRITIQUE
    # -----------------------------------------------------------
    # Autorise TOUT. C'est nécessaire car votre frontend est sur localhost:3000
    # et appelle 127.0.0.1:5000.
    CORS(app, resources={r"/*": {"origins": "*"}})

    # Enregistrement des routes SANS préfixe /api 
    # (car votre App.js appelle directement /predict, /cvss, etc.)
    app.register_blueprint(soc_bp)

    # Route de santé appelée par checkBackendStatus() dans App.js
    @app.route("/")
    def home():
        return jsonify({
            "status": "SOC API running",
            "version": "1.0",
            "message": "Connexion reussie"
        })

    return app

if __name__ == "__main__":
    # Host 0.0.0.0 permet d'être accessible via localhost et 127.0.0.1
    app = create_app()
    app.run(host="0.0.0.0", port=5000, debug=True)
