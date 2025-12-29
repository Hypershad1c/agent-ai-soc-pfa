import React, { useState, useEffect } from 'react';
import './index.css';
import { AlertCircle, Shield, Activity, Database, Target, FileText, ChevronRight, CheckCircle, XCircle, AlertTriangle, Zap, TrendingUp, Users } from 'lucide-react';

// ============================================
// API SERVICE
// ============================================
const API_BASE_URL = 'http://127.0.0.1:5000';

const api = {
  async handleResponse(response) {
    if (!response.ok) {
      const error = await response.json().catch(() => ({
        error: `HTTP Error ${response.status}`
      }));
      throw new Error(error.error || 'Erreur serveur');
    }
    return response.json();
  },

  async predict(features, modelType = 'soc_rf_model') {
    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ features, model_type: modelType })
    });
    return this.handleResponse(response);
  },

  async predictAll(features) {
    const response = await fetch(`${API_BASE_URL}/predict/all`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(features)
    });
    return this.handleResponse(response);
  },

  async calculateCVSS(cvssData) {
    const response = await fetch(`${API_BASE_URL}/cvss`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(cvssData)
    });
    return this.handleResponse(response);
  },

  async getMitreTechniques() {
    const response = await fetch(`${API_BASE_URL}/mitre`);
    return this.handleResponse(response);
  },

  async getModelsInfo() {
    const response = await fetch(`${API_BASE_URL}/models/info`);
    return this.handleResponse(response);
  },

  async healthCheck() {
    const response = await fetch('http://127.0.0.1:5000/');
    return this.handleResponse(response);
  }
};

// ============================================
// SEVERITY BADGE COMPONENT
// ============================================
const SeverityBadge = ({ severity }) => {
  const config = {
    critical: { bg: 'bg-red-900/30', border: 'border-red-500', text: 'text-red-400', icon: XCircle },
    high: { bg: 'bg-orange-900/30', border: 'border-orange-500', text: 'text-orange-400', icon: AlertTriangle },
    medium: { bg: 'bg-yellow-900/30', border: 'border-yellow-500', text: 'text-yellow-400', icon: AlertCircle },
    low: { bg: 'bg-blue-900/30', border: 'border-blue-500', text: 'text-blue-400', icon: CheckCircle },
    info: { bg: 'bg-gray-700/30', border: 'border-gray-500', text: 'text-gray-400', icon: Activity }
  };
  
  const style = config[severity?.toLowerCase()] || config.info;
  const Icon = style.icon;
  
  return (
    <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border ${style.bg} ${style.border}`}>
      <Icon className={`w-4 h-4 ${style.text}`} />
      <span className={`text-sm font-semibold uppercase ${style.text}`}>{severity}</span>
    </div>
  );
};

// ============================================
// ALERT CARD COMPONENT
// ============================================
const AlertCard = ({ alert, onClick }) => (
  <div 
    onClick={onClick}
    className="bg-gray-800/50 border border-gray-700 rounded-lg p-4 hover:bg-gray-800 hover:border-cyan-600 transition-all cursor-pointer group"
  >
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-cyan-900/30 rounded-lg">
          <AlertCircle className="w-5 h-5 text-cyan-400" />
        </div>
        <div>
          <h3 className="text-white font-semibold">{alert.title}</h3>
          <p className="text-gray-400 text-xs mt-0.5">{alert.timestamp}</p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-500 group-hover:text-cyan-400 transition-colors" />
    </div>
    
    <div className="mb-3">
      <SeverityBadge severity={alert.severity} />
    </div>
    
    <div className="grid grid-cols-2 gap-3 text-sm">
      <div>
        <span className="text-gray-400">Source:</span>
        <span className="text-white ml-2 font-mono text-xs">{alert.source_ip}</span>
      </div>
      <div>
        <span className="text-gray-400">Destination:</span>
        <span className="text-white ml-2 font-mono text-xs">{alert.dest_ip}</span>
      </div>
      <div>
        <span className="text-gray-400">Protocol:</span>
        <span className="text-cyan-400 ml-2 font-semibold">{alert.protocol}</span>
      </div>
      <div>
        <span className="text-gray-400">Port:</span>
        <span className="text-white ml-2">{alert.port || 'N/A'}</span>
      </div>
    </div>
  </div>
);

// ============================================
// MODEL SELECTOR COMPONENT
// ============================================
const ModelSelector = ({ models, selected, onSelect }) => (
  <div className="flex items-center gap-2">
    <Database className="w-4 h-4 text-gray-400" />
    <select
      value={selected}
      onChange={(e) => onSelect(e.target.value)}
      className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
    >
      {models.map(model => (
        <option key={model} value={model}>{model}</option>
      ))}
      <option value="all">🔮 Consensus (Tous les modèles)</option>
    </select>
  </div>
);

// ============================================
// DASHBOARD PAGE
// ============================================
const Dashboard = ({ userRole }) => {
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      title: 'Suspicious Network Traffic',
      severity: 'high',
      source_ip: '192.168.1.100',
      dest_ip: '10.0.0.50',
      protocol: 'TCP',
      port: 443,
      timestamp: '2025-12-27 14:32:15'
    },
    {
      id: 2,
      title: 'Multiple Failed Login Attempts',
      severity: 'medium',
      source_ip: '172.16.0.45',
      dest_ip: '192.168.1.10',
      protocol: 'SSH',
      port: 22,
      timestamp: '2025-12-27 14:28:03'
    },
    {
      id: 3,
      title: 'Port Scan Detected',
      severity: 'high',
      source_ip: '10.0.0.150',
      dest_ip: '192.168.1.5',
      protocol: 'TCP',
      port: 80,
      timestamp: '2025-12-27 14:15:22'
    }
  ]);
  
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [availableModels, setAvailableModels] = useState(['soc_rf_model']);
  const [selectedModel, setSelectedModel] = useState('soc_rf_model');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    checkBackend();
    loadModelsInfo();
  }, []);

  const checkBackend = async () => {
    try {
      await api.healthCheck();
      setBackendStatus('online');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const loadModelsInfo = async () => {
    try {
      const info = await api.getModelsInfo();
      if (info.models && info.models.length > 0) {
        setAvailableModels(info.models);
        setSelectedModel(info.models[0]);
      }
    } catch (error) {
      console.error('Erreur chargement modèles:', error);
    }
  };

  const analyzeAlert = async (alert) => {
    setLoading(true);
    setSelectedAlert(alert);
    setPrediction(null);
    
    try {
      const features = {
        source_ip: alert.source_ip,
        dest_ip: alert.dest_ip,
        protocol: alert.protocol,
        port: alert.port || 443,
        bytes_sent: Math.floor(Math.random() * 5000) + 1000,
        bytes_received: Math.floor(Math.random() * 10000) + 2000,
        duration: Math.floor(Math.random() * 120) + 10,
        flags: 'SYN,ACK'
      };
      
      let result;
      if (selectedModel === 'all') {
        result = await api.predictAll(features);
      } else {
        result = await api.predict(features, selectedModel);
      }
      
      setPrediction(result);
    } catch (error) {
      console.error('Erreur analyse:', error);
      setPrediction({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Backend Status Banner */}
      {backendStatus === 'offline' && (
        <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 flex items-center gap-3">
          <XCircle className="w-5 h-5 text-red-400" />
          <div>
            <p className="text-red-400 font-semibold">Backend non accessible</p>
            <p className="text-red-300 text-sm">Vérifiez que le serveur Flask est démarré sur http://127.0.0.1:5000</p>
          </div>
        </div>
      )}

      {/* Header Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-red-900/20 to-red-800/10 border border-red-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-400 text-sm font-medium">Critical Alerts</p>
              <p className="text-white text-3xl font-bold mt-1">12</p>
              <p className="text-red-300 text-xs mt-1">+3 depuis hier</p>
            </div>
            <AlertTriangle className="w-10 h-10 text-red-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-orange-900/20 to-orange-800/10 border border-orange-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-400 text-sm font-medium">High Priority</p>
              <p className="text-white text-3xl font-bold mt-1">28</p>
              <p className="text-orange-300 text-xs mt-1">-5 depuis hier</p>
            </div>
            <AlertCircle className="w-10 h-10 text-orange-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-cyan-900/20 to-cyan-800/10 border border-cyan-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-cyan-400 text-sm font-medium">Total Events</p>
              <p className="text-white text-3xl font-bold mt-1">1,284</p>
              <p className="text-cyan-300 text-xs mt-1">Dernière heure</p>
            </div>
            <Activity className="w-10 h-10 text-cyan-500 opacity-50" />
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-900/20 to-green-800/10 border border-green-700/50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-400 text-sm font-medium">Resolved</p>
              <p className="text-white text-3xl font-bold mt-1">1,156</p>
              <p className="text-green-300 text-xs mt-1">90% taux résolution</p>
            </div>
            <CheckCircle className="w-10 h-10 text-green-500 opacity-50" />
          </div>
        </div>
      </div>

      {/* Model Selector */}
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-cyan-400" />
            <h3 className="text-white font-semibold">Configuration de l'analyse</h3>
          </div>
          <ModelSelector
            models={availableModels}
            selected={selectedModel}
            onSelect={setSelectedModel}
          />
        </div>
      </div>

      {/* Alerts List */}
      <div>
        <h2 className="text-white text-xl font-bold mb-4 flex items-center gap-2">
          <Shield className="w-6 h-6 text-cyan-400" />
          Alertes Actives
          <span className="text-sm font-normal text-gray-400 ml-2">({alerts.length} alertes)</span>
        </h2>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          {alerts.map(alert => (
            <AlertCard 
              key={alert.id} 
              alert={alert} 
              onClick={() => analyzeAlert(alert)}
            />
          ))}
        </div>
      </div>

      {/* Analysis Results */}
      {selectedAlert && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-white text-lg font-bold mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-cyan-400" />
            Résultats de l'Analyse ML
            {selectedModel === 'all' && <span className="text-sm font-normal text-purple-400">(Consensus Multi-Modèles)</span>}
          </h3>
          
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-cyan-400"></div>
              <span className="text-gray-400 ml-3">Analyse en cours avec {selectedModel === 'all' ? 'tous les modèles' : selectedModel}...</span>
            </div>
          ) : prediction ? (
            <div className="space-y-4">
              {prediction.error ? (
                <div className="bg-red-900/20 border border-red-700 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <XCircle className="w-5 h-5 text-red-400" />
                    <span className="text-red-400 font-semibold">Erreur d'analyse</span>
                  </div>
                  <p className="text-red-300 text-sm">{prediction.error}</p>
                </div>
              ) : (
                <>
                  {/* Résultats principaux */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-gray-400 text-sm mb-1">Prédiction</p>
                      <p className="text-white text-2xl font-bold">
                        {prediction.consensus_prediction || prediction.prediction}
                      </p>
                      {prediction.model_used && (
                        <p className="text-gray-500 text-xs mt-1">Modèle: {prediction.model_used}</p>
                      )}
                    </div>
                    
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-gray-400 text-sm mb-1">Confiance</p>
                      <div className="flex items-baseline gap-2">
                        <p className="text-white text-2xl font-bold">
                          {prediction.average_confidence || prediction.confidence}%
                        </p>
                        <TrendingUp className="w-4 h-4 text-green-400" />
                      </div>
                    </div>
                    
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-gray-400 text-sm mb-1">CVSS Score</p>
                      <p className="text-white text-2xl font-bold">
                        {prediction.cvss_score || 'N/A'}
                      </p>
                    </div>
                  </div>

                  {/* Résultats individuels (consensus) */}
                  {prediction.individual_results && (
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-gray-400 text-sm mb-3 flex items-center gap-2">
                        <Users className="w-4 h-4" />
                        Résultats individuels ({prediction.models_used} modèles)
                      </p>
                      <div className="space-y-2">
                        {prediction.individual_results.map((result, idx) => (
                          <div key={idx} className="flex items-center justify-between bg-gray-800/50 rounded p-2">
                            <span className="text-gray-300 text-sm font-mono">{result.model}</span>
                            <div className="flex items-center gap-3">
                              <span className="text-white font-semibold">{result.prediction}</span>
                              <span className="text-cyan-400 text-sm">{result.confidence}%</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* MITRE Techniques */}
                  {prediction.mitre_techniques && prediction.mitre_techniques.length > 0 && (
                    <div className="bg-gray-900/50 rounded-lg p-4 border border-gray-700">
                      <p className="text-gray-400 text-sm mb-2">MITRE ATT&CK Techniques</p>
                      <div className="flex flex-wrap gap-2">
                        {prediction.mitre_techniques.map((tech, idx) => (
                          <span key={idx} className="bg-purple-900/30 border border-purple-700 text-purple-300 px-3 py-1 rounded-full text-sm font-mono">
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  
                  {/* Actions SOAR */}
                  {userRole === 'L2' && (
                    <div className="flex gap-3 pt-2">
                      <button className="bg-cyan-600 hover:bg-cyan-700 text-white px-6 py-2.5 rounded-lg transition-colors font-semibold flex items-center gap-2">
                        <Zap className="w-4 h-4" />
                        Exécuter Playbook
                      </button>
                      <button className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2.5 rounded-lg transition-colors font-semibold">
                        Créer Ticket
                      </button>
                      <button className="bg-gray-700 hover:bg-gray-600 text-white px-6 py-2.5 rounded-lg transition-colors font-semibold">
                        Bloquer IP
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

// ============================================
// CVSS SCORING PAGE
// ============================================
const CvssScoring = () => {
  const [cvssData, setCvssData] = useState({
    AV: 'N', AC: 'L', PR: 'N', UI: 'N',
    S: 'U', C: 'H', I: 'H', A: 'H'
  });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const metrics = {
    AV: { label: 'Attack Vector', options: { N: 'Network', A: 'Adjacent', L: 'Local', P: 'Physical' }},
    AC: { label: 'Attack Complexity', options: { L: 'Low', H: 'High' }},
    PR: { label: 'Privileges Required', options: { N: 'None', L: 'Low', H: 'High' }},
    UI: { label: 'User Interaction', options: { N: 'None', R: 'Required' }},
    S: { label: 'Scope', options: { U: 'Unchanged', C: 'Changed' }},
    C: { label: 'Confidentiality', options: { N: 'None', L: 'Low', H: 'High' }},
    I: { label: 'Integrity', options: { N: 'None', L: 'Low', H: 'High' }},
    A: { label: 'Availability', options: { N: 'None', L: 'Low', H: 'High' }}
  };

  const calculateScore = async () => {
    setLoading(true);
    try {
      const response = await api.calculateCVSS(cvssData);
      setResult(response);
    } catch (error) {
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (score) => {
    if (score >= 9.0) return 'text-red-400';
    if (score >= 7.0) return 'text-orange-400';
    if (score >= 4.0) return 'text-yellow-400';
    return 'text-green-400';
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <h2 className="text-white text-xl font-bold mb-6 flex items-center gap-2">
          <Target className="w-6 h-6 text-cyan-400" />
          CVSS v3.1 Score Calculator
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          {Object.entries(metrics).map(([key, { label, options }]) => (
            <div key={key}>
              <label className="block text-gray-400 text-sm mb-2 font-medium">{label}</label>
              <select
                value={cvssData[key]}
                onChange={(e) => setCvssData({ ...cvssData, [key]: e.target.value })}
                className="w-full bg-gray-900 border border-gray-700 text-white rounded-lg px-3 py-2.5 focus:border-cyan-500 focus:outline-none transition-colors"
              >
                {Object.entries(options).map(([value, label]) => (
                  <option key={value} value={value}>{label} ({value})</option>
                ))}
              </select>
            </div>
          ))}
        </div>
        
        <button
          onClick={calculateScore}
          disabled={loading}
          className="bg-cyan-600 hover:bg-cyan-700 disabled:bg-gray-700 disabled:cursor-not-allowed text-white px-8 py-3 rounded-lg transition-colors font-semibold flex items-center gap-2"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Calcul en cours...
            </>
          ) : (
            <>
              <Target className="w-4 h-4" />
              Calculer le Score
            </>
          )}
        </button>
      </div>

      {result && (
        <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
          <h3 className="text-white text-lg font-bold mb-4">Résultats</h3>
          
          {result.error ? (
            <div className="bg-red-900/20 border border-red-700 rounded-lg p-4 text-red-400">
              Erreur: {result.error}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-gray-900/50 rounded-lg p-6 text-center border border-gray-700">
                  <p className="text-gray-400 text-sm mb-2">Base Score</p>
                  <p className={`text-6xl font-bold ${getSeverityColor(result.score || 8.8)}`}>
                    {result.score || '8.8'}
                  </p>
                </div>
                
                <div className="bg-gray-900/50 rounded-lg p-6 text-center border border-gray-700">
                  <p className="text-gray-400 text-sm mb-3">Severity</p>
                  <SeverityBadge severity={result.severity || 'High'} />
                </div>
                
                <div className="bg-gray-900/50 rounded-lg p-6 border border-gray-700">
                  <p className="text-gray-400 text-sm mb-2">Vector String</p>
                  <code className="text-cyan-400 text-xs break-all block bg-gray-800 p-2 rounded">
                    {result.vector || 'CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H'}
                  </code>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ============================================
// MITRE ATT&CK PAGE
// ============================================
const MitreMapping = () => {
  const [techniques, setTechniques] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTechniques();
  }, []);

  const loadTechniques = async () => {
    setLoading(true);
    try {
      const data = await api.getMitreTechniques();
      setTechniques(data.techniques || []);
    } catch (error) {
      console.error('Erreur chargement techniques:', error);
      setTechniques([]);
    } finally {
      setLoading(false);
    }
  };

  const getTacticColor = (tactic) => {
    const colors = {
      'Initial Access': 'bg-purple-900/30 border-purple-700 text-purple-300',
      'Execution': 'bg-red-900/30 border-red-700 text-red-300',
      'Persistence': 'bg-orange-900/30 border-orange-700 text-orange-300',
      'Command and Control': 'bg-blue-900/30 border-blue-700 text-blue-300',
      'Credential Access': 'bg-pink-900/30 border-pink-700 text-pink-300',
      'Lateral Movement': 'bg-indigo-900/30 border-indigo-700 text-indigo-300',
      'Discovery': 'bg-teal-900/30 border-teal-700 text-teal-300'
    };
    return colors[tactic] || 'bg-gray-700/30 border-gray-600 text-gray-300';
  };

  return (
    <div className="space-y-6">
      <div className="bg-gray-800/50 border border-gray-700 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-white text-xl font-bold flex items-center gap-2">
            <FileText className="w-6 h-6 text-cyan-400" />
            MITRE ATT&CK Techniques
            {techniques.length > 0 && (
              <span className="text-sm font-normal text-gray-400 ml-2">({techniques.length} techniques)</span>
            )}
          </h2>
          <button
            onClick={loadTechniques}
            disabled={loading}
            className="bg-gray-700 hover:bg-gray-600 disabled:bg-gray-800 text-white px-4 py-2 rounded-lg transition-colors text-sm font-semibold"
          >
            {loading ? 'Chargement...' : 'Actualiser'}
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-400"></div>
<span className="text-gray-400 ml-3">Chargement des techniques...</span>
</div>
) : (
<div className="space-y-3">
{techniques.map((tech, idx) => (
  <div
    key={idx}
    className="bg-gray-900/50 border border-gray-700 rounded-lg p-4 hover:border-cyan-700 transition-colors"
  >
    <div className="flex items-start justify-between mb-2">
      <div className="flex items-center gap-3">
        <span className="bg-cyan-900/30 border border-cyan-700 text-cyan-300 px-2 py-1 rounded text-sm font-mono font-semibold">
          {tech.id}
        </span>

        <h3 className="text-white font-semibold">
          {tech.name}
        </h3>
      </div>

      {/* ✅ FIX ICI */}
      <span
        className={`px-3 py-1 rounded-full text-xs font-medium border ${getTacticColor(
          tech.tactic
        )}`}
      >
        {tech.tactic}
      </span>
    </div>

    <p className="text-gray-400 text-sm">
      {tech.description}
    </p>
  </div>
))}

{techniques.length === 0 && (
  <div className="text-center py-12 text-gray-500">
    Aucune technique détectée
  </div>
)}
</div>
)}
</div>
</div>
);
};
// ============================================
// MAIN APP
// ============================================
export default function App() {
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [userRole, setUserRole] = useState('L2');
  const [backendStatus, setBackendStatus] = useState('checking');

  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const checkBackendStatus = async () => {
    try {
      await api.healthCheck();
      setBackendStatus('online');
    } catch (error) {
      setBackendStatus('offline');
    }
  };

  const pages = [
    { id: 'dashboard', label: 'Dashboard', icon: Activity },
    { id: 'cvss', label: 'CVSS Scoring', icon: Target },
    { id: 'mitre', label: 'MITRE ATT&CK', icon: FileText }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      
      {/* Header */}
      <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">

            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-900/30 rounded-lg">
                <Shield className="w-8 h-8 text-cyan-400" />
              </div>
              <div>
                <h1 className="text-white text-xl font-bold">SOC Platform</h1>
                <p className="text-gray-400 text-sm">Security Operations Center</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <select
                value={userRole}
                onChange={(e) => setUserRole(e.target.value)}
                className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-2 text-sm focus:border-cyan-500 focus:outline-none"
              >
                <option value="L1">👁️ Analyst L1</option>
                <option value="L2">⚡ Analyst L2</option>
              </select>

              <div
                className={`flex items-center gap-2 rounded-lg px-3 py-2 ${
                  backendStatus === 'online'
                    ? 'bg-green-900/20 border border-green-700'
                    : backendStatus === 'offline'
                    ? 'bg-red-900/20 border border-red-700'
                    : 'bg-gray-800 border border-gray-700'
                }`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    backendStatus === 'online'
                      ? 'bg-green-400 animate-pulse'
                      : backendStatus === 'offline'
                      ? 'bg-red-400'
                      : 'bg-gray-400 animate-pulse'
                  }`}
                />
                <span
                  className={`text-sm font-medium ${
                    backendStatus === 'online'
                      ? 'text-green-400'
                      : backendStatus === 'offline'
                      ? 'text-red-400'
                      : 'text-gray-400'
                  }`}
                >
                  {backendStatus === 'online'
                    ? 'Backend Actif'
                    : backendStatus === 'offline'
                    ? 'Backend Inactif'
                    : 'Vérification...'}
                </span>
              </div>
            </div>

          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-gray-900/50 border-b border-gray-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex gap-1">
            {pages.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setCurrentPage(id)}
                className={`flex items-center gap-2 px-4 py-3 border-b-2 transition-all ${
                  currentPage === id
                    ? 'border-cyan-400 text-cyan-400 bg-cyan-900/10'
                    : 'border-transparent text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="font-medium">{label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        {currentPage === 'dashboard' && <Dashboard userRole={userRole} />}
        {currentPage === 'cvss' && <CvssScoring />}
        {currentPage === 'mitre' && <MitreMapping />}
      </main>

      {/* Footer */}
      <footer className="bg-gray-900/50 border-t border-gray-800 mt-12">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between text-sm">
            <p className="text-gray-500">
              SOC Platform v1.0 - Powered by ML & MITRE ATT&CK Framework
            </p>
            <div className="flex items-center gap-4 text-gray-500">
              <span>Backend: http://127.0.0.1:5000</span>
              <span>•</span>
              <span>Frontend: http://localhost:3000</span>
            </div>
          </div>
        </div>
      </footer>

    </div>
  );
}

// L'URL de base + le préfixe que vous avez défini
const API_URL = "http://127.0.0.1:5000";

// Fonction de test
async function checkBackendConnection() {
    try {
        // On tente d'appeler la route racine définie dans votre code
        const response = await fetch(`${API_URL}/`); 
        
        if (response.ok) {
            const data = await response.json();
            console.log("✅ SUCCÈS : Frontend connecté au Backend !");
            console.log("Message du serveur :", data.status); // Devrait afficher "SOC Platform API Running"
        } else {
            console.error("⚠️ Erreur serveur :", response.status);
        }
    } catch (error) {
        console.error("❌ ÉCHEC : Impossible d'atteindre le backend. Vérifiez qu'il est lancé.", error);
    }
}

// Lancer le test
checkBackendConnection();