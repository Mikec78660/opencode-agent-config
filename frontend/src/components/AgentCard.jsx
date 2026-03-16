import GPUSelector from './GPUSelector';
import VRAMIndicator from './VRAMIndicator';
import ParameterPanel from './ParameterPanel';
import './AgentCard.css';

const AGENTS = [
  { id: 'orchestrator', name: 'Orchestrator', image: '/images/orchestrator.png' },
  { id: 'programmer', name: 'Programmer', image: '/images/programmer.webp' },
  { id: 'quality', name: 'Quality', image: '/images/quality.svg' },
  { id: 'designer', name: 'Designer', image: '/images/designer.png' },
  { id: 'explorer', name: 'Explorer', image: '/images/explorer.png' },
  { id: 'librarian', name: 'Librarian', image: '/images/librarian.png' },
  { id: 'fixer', name: 'Fixer', image: '/images/fixer.png' },
  { id: 'embedding', name: 'Embedding', image: '/images/embedding.svg' },
];

function AgentCard({ agentId, models, gpus, config, onChange }) {
  const agent = AGENTS.find(a => a.id === agentId) || { id: agentId, name: agentId, image: '' };
  
  // Get selected model
  const selectedModelName = config.model 
    ? models.find(m => m.path === config.model)?.name 
    : '';
  const selectedModel = models.find(m => m.name === selectedModelName);
  const modelSizeGB = selectedModel?.sizeGB || 0;
  
  // Parse device string to array of GPU IDs
  const selectedGpus = config.device 
    ? config.device.split(',').map(d => d.trim())
    : [];

  const handleModelChange = (e) => {
    const modelPath = e.target.value;
    onChange({ ...config, model: modelPath });
  };

  const handleGpuChange = (newGpus) => {
    onChange({ ...config, device: newGpus.join(',') });
  };

  const handleParamChange = (newParams) => {
    onChange({ ...config, ...newParams });
  };

  return (
    <div className="agent-card">
      <div className="agent-header">
        <h3 className="agent-name">{agent.name}</h3>
      </div>
      
      <div className="agent-body">
        <div className="agent-image-container">
          <img 
            src={agent.image} 
            alt={agent.name} 
            className="agent-image"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        </div>
        
        <div className="model-select">
          <label>Model:</label>
          <select value={config.model || ''} onChange={handleModelChange}>
            <option value="">-- Select Model --</option>
            {models.map(model => (
              <option key={model.name} value={model.path}>
                {model.name} ({model.sizeGB}GB)
              </option>
            ))}
          </select>
        </div>
        
        <VRAMIndicator 
          selectedGpus={selectedGpus}
          modelSizeGB={modelSizeGB}
          gpus={gpus}
        />
        
        <GPUSelector 
          gpus={gpus}
          selectedGpus={selectedGpus}
          onChange={handleGpuChange}
        />
        
        <ParameterPanel 
          config={config}
          onChange={handleParamChange}
        />
      </div>
    </div>
  );
}

export default AgentCard;
