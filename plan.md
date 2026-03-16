# Opencode & Llama.cpp Configuration UI - Implementation Plan

## 1. Architecture

- **Frontend**: React + Vite (existing scaffold at `/opt/oc-setup/frontend/`)
- **Backend**: Simple Express server - handles file I/O, model scanning, VRAM calculations
- **Communication**: REST API between frontend and backend

## 2. Data Flow

```
React Frontend ←→ Express Backend ←→ File System
                                    ├── /mnt/AI/*.gguf (models)
                                    ├── /opt/oc-setup/config.ini
                                    ├── /root/.config/opencode/config.json
                                    └── /root/.config/opencode/oh-my-opencode-slim.json
```

## 3. Features

### 3.1 Model Discovery (on server start)
- Scan `/mnt/AI/` for all `*.gguf` files
- Group multi-part files by extracting base name (remove `-0000X-of-XXXX` pattern)
- Sum sizes of all parts for each base model
- Return list: `[{ name: "Qwen3-Coder-Next-Q6_K", sizeGB: 76, path: "/mnt/AI/..." }]`

### 3.2 Agent Images
- Download from `https://raw.githubusercontent.com/alvinunreal/oh-my-opencode-slim/master/img/{agent}.png`
- Save to `/opt/oc-setup/images/` directory
- Agents: orchestrator, programmer, designer, explorer, librarian, fixer, embedding
- quality: use placeholder (no image exists in repo)

### 3.3 Agent Cards (8 total)
- **Image**: Local from `/opt/oc-setup/images/{agent}.png`
- **Model dropdown**: Filter to first part only (e.g., "Qwen3-Coder-Next-Q6_K")
- **GPU checkboxes**: 8 GPUs with VRAM display
- **VRAM indicator**: Shows model fit status + max context size

### 3.4 Parameters
**Standard (always visible)**:
- model (dropdown)
- device (GPU checkboxes - handled separately)
- n-gpu-layers (number input)
- parallel (number input)
- batch-size, ubatch-size
- ctx-size
- cache-type-k, cache-type-v (dropdown)
- backend-sampling, direct-io, perf, kv-offload, no-host (checkboxes)
- embedding, pooling (checkboxes/dropdowns)

**Advanced (per-agent toggle)**:
- All other relevant llama-args from `llama-args.txt`
- Thread settings, rope scaling, flash attention, etc.

### 3.5 VRAM Calculator
```
Available VRAM = Sum(selected GPU VRAMs)
Model Size = Sum of all GGUF parts for selected model
Reserved = ~2GB overhead
Context Memory ≈ 0.1GB per 1K tokens

Max Context = floor((Available VRAM - Model Size - Reserved) / 0.1) * 1000
```

### 3.6 Auto Parallel
- Track model → agent assignments
- If multiple agents use same model, auto-set `parallel` to agent count

### 3.7 Apply Action
- **Validate**: Show warning if model > available VRAM (doesn't block apply)
- **Write** `/opt/oc-setup/config.ini`: All agent sections
- **Write** `/root/.config/opencode/config.json`:
  - Add `opencode-local` provider at `http://opencode-local.lan:8080/v1`
  - Add model definitions for each agent
- **Write** `/root/.config/opencode/oh-my-opencode-slim.json`:
  - Update `presets.{agent}.model` to `opencode-local/{agent}`
  - Preserve `fallback` section unchanged

## 4. GPU List

| ID | Name | VRAM |
|----|------|------|
| CUDA0 | Tesla P100-PCIE-16GB | 16269 MiB |
| CUDA1 | Tesla P100-PCIE-16GB | 16269 MiB |
| CUDA2 | Tesla P40 | 24438 MiB |
| CUDA3 | Tesla P40 | 24438 MiB |
| CUDA4 | Tesla P40 | 24438 MiB |
| RPC0 | NVIDIA GeForce RTX 3090 | 24219 MiB |
| RPC1 | Tesla P4 | 8109 MiB |
| RPC2 | Tesla P4 | 8109 MiB |

## 5. UI Layout

```
┌─────────────────────────────────────────────────────────────┐
│  Opencode Agent Configuration           [Apply Settings]    │
├─────────────────────────────────────────────────────────────┤
│ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐│
│ │  [Image]        │ │  [Image]        │ │  [Image]        ││
│ │  Orchestrator   │ │  Programmer     │ │  Quality        ││
│ │                 │ │                 │ │                 ││
│ │ Model: [▼_____] │ │ Model: [▼_____] │ │ Model: [▼_____] ││
│ │ [✅ Fits]       │ │ [⚠️ Warning]    │ │ [✅ Fits]       ││
│ │                 │ │                 │ │                 ││
│ │ GPUs:           │ │ GPUs:           │ │ GPUs:           ││
│ │ ☑ CUDA0 16GB   │ │ ☑ CUDA1 16GB   │ │ ☑ RPC0 24GB   ││
│ │ ☐ CUDA1        │ │ ☑ CUDA2 24GB   │ │                 ││
│ │ ☐ CUDA2 24GB   │ │                 │ │                 ││
│ │                 │ │                 │ │                 ││
│ │ VRAM: 16GB     │ │ VRAM: 40GB     │ │ VRAM: 24GB     ││
│ │ MaxCtx: 200K   │ │ MaxCtx: 180K   │ │ MaxCtx: 80K    ││
│ │                 │ │                 │ │                 ││
│ │ [Parameters]    │ │ [Parameters]    │ │ [Parameters]    ││
│ │ [+ Advanced]    │ │ [+ Advanced]    │ │ [+ Advanced]    ││
│ └─────────────────┘ └─────────────────┘ └─────────────────┘│
└─────────────────────────────────────────────────────────────┘
```

## 6. Implementation Steps

### Step 1: Download Images
- Fetch agent images from GitHub and save to `/opt/oc-setup/images/`
- Create placeholder for quality agent

### Step 2: Create Express Backend
- `server/index.js` - Main server entry
- `server/routes/api.js` - API endpoints:
  - `GET /api/models` - Return available models with sizes
  - `GET /api/config` - Return current config.ini
  - `POST /api/config` - Apply configuration (write all 3 config files)

### Step 3: Enhance React Frontend
- Update `main.jsx` - Use real data from API, manage state
- Enhance `AgentCard.jsx` - Add model dropdown, GPU selector, VRAM indicator
- Enhance `ParameterPanel.jsx` - Add standard + advanced parameters
- Update styling with dark theme

### Step 4: Integrate VRAM Calculations
- Calculate total VRAM from selected GPUs
- Calculate max context based on model size
- Show fit/warning indicators

### Step 5: Add Apply Functionality
- Connect Apply button to POST /api/config
- Write all three configuration files
- Show success/error feedback
