import { useState } from 'react';
import './ParameterPanel.css';

const STANDARD_PARAMS = [
  { key: 'n-gpu-layers', label: 'GPU Layers', type: 'number' },
  { key: 'parallel', label: 'Parallel', type: 'number' },
  { key: 'batch-size', label: 'Batch Size', type: 'number' },
  { key: 'ubatch-size', label: 'Ubatch Size', type: 'number' },
  { key: 'ctx-size', label: 'Context Size', type: 'number' },
  { key: 'cache-type-k', label: 'Cache Type K', type: 'select', 
    options: ['f32', 'f16', 'bf16', 'q8_0', 'q4_0', 'q4_1', 'iq4_nl', 'q5_0', 'q5_1'] },
  { key: 'cache-type-v', label: 'Cache Type V', type: 'select',
    options: ['f32', 'f16', 'bf16', 'q8_0', 'q4_0', 'q4_1', 'iq4_nl', 'q5_0', 'q5_1'] },
  { key: 'backend-sampling', label: 'Backend Sampling', type: 'checkbox' },
  { key: 'direct-io', label: 'Direct IO', type: 'checkbox' },
  { key: 'perf', label: 'Performance', type: 'checkbox' },
  { key: 'kv-offload', label: 'KV Offload', type: 'checkbox' },
  { key: 'no-host', label: 'No Host', type: 'checkbox' },
];

const ADVANCED_PARAMS = [
  { key: 'threads', label: 'Threads', type: 'number' },
  { key: 'threads-batch', label: 'Threads Batch', type: 'number' },
  { key: 'flash-attn', label: 'Flash Attention', type: 'select', options: ['on', 'off', 'auto'] },
  { key: 'rope-scaling', label: 'RoPE Scaling', type: 'select', options: ['none', 'linear', 'yarn'] },
  { key: 'rope-scale', label: 'RoPE Scale', type: 'number' },
  { key: 'split-mode', label: 'Split Mode', type: 'select', options: ['none', 'layer', 'row'] },
  { key: 'main-gpu', label: 'Main GPU', type: 'number' },
  { key: 'tensor-split', label: 'Tensor Split', type: 'text' },
  { key: 'mmap', label: 'Memory Map', type: 'checkbox' },
  { key: 'mlock', label: 'MLock', type: 'checkbox' },
  { key: 'embedding', label: 'Embedding', type: 'checkbox' },
  { key: 'pooling', label: 'Pooling', type: 'select', options: ['none', 'mean', 'cls', 'last', 'rank'] },
  { key: 'temperature', label: 'Temperature', type: 'number' },
  { key: 'top-k', label: 'Top K', type: 'number' },
  { key: 'top-p', label: 'Top P', type: 'number' },
];

function ParameterPanel({ config, onChange }) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleChange = (key, value, type) => {
    let parsedValue = value;
    if (type === 'number') {
      parsedValue = value === '' ? 0 : Number(value);
    } else if (type === 'checkbox') {
      parsedValue = value;
    }
    onChange({ ...config, [key]: parsedValue });
  };

  const renderParam = (param) => {
    const value = config[param.key] !== undefined ? config[param.key] : '';
    
    if (param.type === 'select') {
      return (
        <select
          value={value}
          onChange={(e) => handleChange(param.key, e.target.value, param.type)}
        >
          <option value="">--</option>
          {param.options.map(opt => (
            <option key={opt} value={opt}>{opt}</option>
          ))}
        </select>
      );
    }
    
    if (param.type === 'checkbox') {
      return (
        <input
          type="checkbox"
          checked={value === true || value === 'true'}
          onChange={(e) => handleChange(param.key, e.target.checked, param.type)}
        />
      );
    }
    
    return (
      <input
        type={param.type}
        value={value}
        onChange={(e) => handleChange(param.key, e.target.value, param.type)}
      />
    );
  };

  return (
    <div className="parameter-panel">
      <div className="params-grid">
        {STANDARD_PARAMS.map(param => (
          <div key={param.key} className="param-field">
            <label>{param.label}</label>
            {renderParam(param)}
          </div>
        ))}
      </div>
      
      <button 
        className="toggle-advanced"
        onClick={() => setShowAdvanced(!showAdvanced)}
      >
        {showAdvanced ? '[- Advanced]' : '[+ Advanced]'}
      </button>
      
      {showAdvanced && (
        <div className="params-grid advanced">
          {ADVANCED_PARAMS.map(param => (
            <div key={param.key} className="param-field">
              <label>{param.label}</label>
              {renderParam(param)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ParameterPanel;
