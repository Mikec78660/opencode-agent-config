import { useState, useEffect, useMemo } from 'react'
import AgentCard from './components/AgentCard'
import './App.css'

const AGENT_IDS = [
  'orchestrator',
  'programmer', 
  'quality',
  'designer',
  'explorer',
  'librarian',
  'fixer',
  'embedding'
];

// Default config for each agent
const getDefaultAgentConfig = () => ({
  model: '',
  device: '',
  'n-gpu-layers': 999,
  parallel: 1,
  'batch-size': 2048,
  'ubatch-size': 512,
  'ctx-size': 4096,
  'cache-type-k': 'q8_0',
  'cache-type-v': 'q8_0',
  'backend-sampling': false,
  'direct-io': false,
  perf: true,
  'kv-offload': true,
  'no-host': false,
  embedding: false,
  pooling: 'mean'
});

function App() {
  const [loading, setLoading] = useState(true)
  const [models, setModels] = useState([])
  const [gpus, setGpus] = useState([])
  const [configs, setConfigs] = useState({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState(null)

  useEffect(() => {
    Promise.all([
      fetch('/api/models').then(r => r.json()),
      fetch('/api/gpus').then(r => r.json()),
      fetch('/api/config').then(r => r.json())
    ]).then(([modelsData, gpusData, configData]) => {
      setModels(modelsData)
      setGpus(gpusData)
      
      // Load config from server, or use defaults
      const agentConfigs = {};
      AGENT_IDS.forEach(agentId => {
        if (configData[agentId]) {
          agentConfigs[agentId] = configData[agentId];
        } else {
          agentConfigs[agentId] = getDefaultAgentConfig();
        }
      });
      setConfigs(agentConfigs)
      setLoading(false)
    }).catch(err => {
      console.error('Failed to load data:', err);
      setLoading(false);
    })
  }, [])

  // Auto-parallel: count agents using same model
  const modelUsage = useMemo(() => {
    const usage = {};
    Object.entries(configs).forEach(([agentId, config]) => {
      if (config.model) {
        const baseName = models.find(m => m.path === config.model)?.name || config.model;
        usage[baseName] = (usage[baseName] || 0) + 1;
      }
    });
    return usage;
  }, [configs, models]);

  const handleConfigChange = (agentId, newConfig) => {
    setConfigs(prev => ({
      ...prev,
      [agentId]: newConfig
    }));
  };

  const handleApply = async () => {
    setSaving(true);
    setMessage(null);
    
    try {
      const response = await fetch('/api/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(configs)
      });
      
      if (response.ok) {
        setMessage({ type: 'success', text: 'Configuration saved successfully!' });
      } else {
        const error = await response.json();
        setMessage({ type: 'error', text: error.error || 'Failed to save configuration' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to save configuration' });
    }
    
    setSaving(false);
  };

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="app">
      <header className="header">
        <h1>Opencode Agent Configuration</h1>
        <button 
          className="apply-button" 
          onClick={handleApply}
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Apply Settings'}
        </button>
      </header>
      
      {message && (
        <div className={`message ${message.type}`}>
          {message.text}
        </div>
      )}
      
      <div className="agents-grid">
        {AGENT_IDS.map(agentId => (
          <AgentCard
            key={agentId}
            agentId={agentId}
            models={models}
            gpus={gpus}
            config={configs[agentId] || getDefaultAgentConfig()}
            onChange={(newConfig) => handleConfigChange(agentId, newConfig)}
          />
        ))}
      </div>
    </div>
  )
}

export default App
