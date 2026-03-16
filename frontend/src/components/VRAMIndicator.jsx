import './VRAMIndicator.css';

function VRAMIndicator({ selectedGpus, modelSizeGB, gpus }) {
  // Calculate total VRAM from selected GPUs
  const totalVRAMMiB = selectedGpus.reduce((sum, gpuId) => {
    const gpu = gpus.find(g => g.id === gpuId);
    return sum + (gpu ? gpu.vramMiB : 0);
  }, 0);
  
  const totalVRAMGB = totalVRAMMiB / 1024;
  const reservedGB = 2; // ~2GB overhead
  const contextMemoryGBPer1K = 0.1;
  
  // Calculate max context
  const availableForContext = totalVRAMGB - modelSizeGB - reservedGB;
  const maxContext = availableForContext > 0 
    ? Math.floor(availableForContext / contextMemoryGBPer1K) * 1000 
    : 0;
  
  // Determine fit status
  const fits = modelSizeGB > 0 && modelSizeGB <= (totalVRAMGB - reservedGB);
  const warning = modelSizeGB > 0 && !fits;
  
  const formatVRAM = (gb) => gb.toFixed(1) + 'GB';
  const formatContext = (ctx) => {
    if (ctx >= 1000) {
      return (ctx / 1000).toFixed(0) + 'K';
    }
    return ctx.toString();
  };

  return (
    <div className="vram-indicator">
      <div className="vram-row">
        <span className="vram-label">VRAM:</span>
        <span className="vram-value">{formatVRAM(totalVRAMGB)}</span>
      </div>
      <div className="vram-row">
        <span className="vram-label">MaxCtx:</span>
        <span className={`vram-value ${warning ? 'warning' : ''}`}>
          {formatContext(maxContext)}
        </span>
      </div>
      {modelSizeGB > 0 && (
        <div className={`fit-status ${fits ? 'fits' : 'warning'}`}>
          {fits ? '✅ Fits' : '⚠️ Warning'}
        </div>
      )}
    </div>
  );
}

export default VRAMIndicator;
