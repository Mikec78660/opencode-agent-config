import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import ini from 'ini';

const router = express.Router();

// GPU list (hardcoded)
const GPUs = [
  { id: 'CUDA0', name: 'Tesla P100-PCIE-16GB', vramMiB: 16269 },
  { id: 'CUDA1', name: 'Tesla P100-PCIE-16GB', vramMiB: 16269 },
  { id: 'CUDA2', name: 'Tesla P40', vramMiB: 24438 },
  { id: 'CUDA3', name: 'Tesla P40', vramMiB: 24438 },
  { id: 'CUDA4', name: 'Tesla P40', vramMiB: 24438 },
  { id: 'RPC0', name: 'NVIDIA GeForce RTX 3090', vramMiB: 24219 },
  { id: 'RPC1', name: 'Tesla P4', vramMiB: 8109 },
  { id: 'RPC2', name: 'Tesla P4', vramMiB: 8109 },
];

// GET /api/gpus - Return the GPU list
router.get('/gpus', (req, res) => {
  res.json(GPUs);
});

// GET /api/models - Scan /mnt/AI/ for all *.gguf files
router.get('/models', async (req, res) => {
  try {
    const aiDir = '/mnt/AI';
    
    // Read directory
    const files = await fs.readdir(aiDir);
    
    // Filter for .gguf files
    const ggufFiles = files.filter(file => file.endsWith('.gguf'));
    
    // Regex pattern to match multi-part files: name-0000X-of-XXXX.gguf
    // Match base name (non-greedy) followed by -XXXXX-of-XXXXX.gguf
    // Note: Part numbers and total parts both have 5 digits (e.g., 00001-of-00004)
    const multiPartPattern = /^(.+?)-[0-9]{5}-of-[0-9]{5}\.gguf$/;
    
    // Map to group files by base name
    const modelMap = new Map();
    
    for (const file of ggufFiles) {
      const match = file.match(multiPartPattern);
      
      if (match) {
        // This is a multi-part file
        const baseName = match[1]; // Everything before -0000X-of-XXXX
        const fullPath = path.join(aiDir, file);
        const stat = await fs.stat(fullPath);
        const sizeGB = Math.round(stat.size / (1024 * 1024 * 1024));
        
        if (!modelMap.has(baseName)) {
          modelMap.set(baseName, {
            name: baseName,
            sizeGB: 0,
            path: fullPath,
            parts: []
          });
        }
        
        const model = modelMap.get(baseName);
        model.sizeGB += sizeGB;
        model.path = fullPath; // Use first part's path
        model.parts.push(file);
      } else {
        // This is a single file
        const stat = await fs.stat(path.join(aiDir, file));
        const sizeGB = Math.round(stat.size / (1024 * 1024 * 1024));
        
        modelMap.set(file, {
          name: file.replace('.gguf', ''),
          sizeGB: sizeGB,
          path: path.join(aiDir, file),
          parts: [file]
        });
      }
    }
    
    // Convert map to array
    const models = Array.from(modelMap.values());
    
    res.json(models);
  } catch (error) {
    console.error('Error scanning models:', error);
    res.status(500).json({ error: 'Failed to scan models' });
  }
});

// GET /api/config - Read and parse config.ini
router.get('/config', async (req, res) => {
  try {
    const configPath = '/opt/oc-setup/config.ini';
    const configContent = await fs.readFile(configPath, 'utf-8');
    const config = ini.parse(configContent);
    res.json(config);
  } catch (error) {
    console.error('Error reading config:', error);
    res.status(500).json({ error: 'Failed to read config' });
  }
});

// POST /api/config - Write configuration files
router.post('/config', async (req, res) => {
  try {
    const agentConfigs = req.body;
    
    // Validate input
    if (!agentConfigs || typeof agentConfigs !== 'object') {
      return res.status(400).json({ error: 'Invalid configuration data' });
    }
    
    // 1. Write /opt/oc-setup/config.ini.test with all agent sections
    const iniConfig = {};
    for (const [agent, config] of Object.entries(agentConfigs)) {
      iniConfig[agent] = config;
    }
    const iniContent = ini.stringify(iniConfig);
    await fs.writeFile('/opt/oc-setup/config.ini.test', iniContent);
    
    // 2. Read original config.json and update it
    let configJson;
    try {
      const originalConfig = await fs.readFile('/root/.config/opencode/config.json', 'utf-8');
      configJson = JSON.parse(originalConfig);
    } catch (e) {
      // If file doesn't exist, create base structure
      configJson = { provider: {} };
    }
    
    // Add opencode-local provider
    configJson.provider = configJson.provider || {};
    configJson.provider['opencode-local'] = {
      npm: '@ai-sdk/openai-compatible',
      name: 'opencode-local',
      options: {
        baseURL: 'http://opencode-local.lan:8080/v1',
        compatibility: 'strict',
        includeUsage: true
      },
      models: {}
    };
    
    // Add model definitions for each agent
    for (const [agent, config] of Object.entries(agentConfigs)) {
      const modelName = config.model ? path.basename(config.model).replace('.gguf', '') : agent;
      configJson.provider['opencode-local'].models[agent] = {
        tools: true,
        tool_call: true,
        name: agent,
        limit: {
          context: config['ctx-size'] || 128000,
          output: 32000
        }
      };
    }
    
    await fs.writeFile('/opt/oc-setup/config.json.test', JSON.stringify(configJson, null, 2));
    
    // 3. Read original oh-my-opencode-slim.json and update only presets
    let ohMyOpencodeSlim;
    try {
      const originalSlim = await fs.readFile('/root/.config/opencode/oh-my-opencode-slim.json', 'utf-8');
      ohMyOpencodeSlim = JSON.parse(originalSlim);
    } catch (e) {
      // If file doesn't exist, create base structure
      ohMyOpencodeSlim = { presets: {}, fallback: {} };
    }
    
    // Update presets.{agent}.model while preserving everything else
    // The presets are under ohMyOpencodeSlim.presets.dynamic (based on the original file)
    const presetKey = ohMyOpencodeSlim.preset || 'dynamic';
    ohMyOpencodeSlim.presets = ohMyOpencodeSlim.presets || {};
    ohMyOpencodeSlim.presets[presetKey] = ohMyOpencodeSlim.presets[presetKey] || {};
    
    for (const agent of Object.keys(agentConfigs)) {
      if (ohMyOpencodeSlim.presets[presetKey][agent]) {
        ohMyOpencodeSlim.presets[presetKey][agent].model = `opencode-local/${agent}`;
      }
    }
    
    // fallback section should be preserved as-is (already in ohMyOpencodeSlim)
    
    await fs.writeFile('/opt/oc-setup/oh-my-opencode-slim.json.test', JSON.stringify(ohMyOpencodeSlim, null, 2));
    
    res.json({ success: true, message: 'Configuration files written successfully' });
  } catch (error) {
    console.error('Error writing config files:', error);
    res.status(500).json({ error: 'Failed to write configuration files' });
  }
});

export default router;
export { GPUs };