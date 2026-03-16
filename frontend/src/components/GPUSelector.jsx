import './GPUSelector.css';

function GPUSelector({ gpus, selectedGpus, onChange }) {
  const handleToggle = (gpuId) => {
    if (selectedGpus.includes(gpuId)) {
      onChange(selectedGpus.filter(id => id !== gpuId));
    } else {
      onChange([...selectedGpus, gpuId]);
    }
  };

  const formatVRAM = (vramMiB) => {
    const gb = vramMiB / 1024;
    return `${gb.toFixed(1)}GB`;
  };

  return (
    <div className="gpu-selector">
      <label className="gpu-selector-label">GPUs:</label>
      <div className="gpu-list">
        {gpus.map(gpu => (
          <label key={gpu.id} className="gpu-item">
            <input
              type="checkbox"
              checked={selectedGpus.includes(gpu.id)}
              onChange={() => handleToggle(gpu.id)}
            />
            <span className="gpu-id">{gpu.id}</span>
            <span className="gpu-vram">{formatVRAM(gpu.vramMiB)}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

export default GPUSelector;
