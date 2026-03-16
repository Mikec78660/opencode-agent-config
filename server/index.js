import express from 'express';
import cors from 'cors';

// GPU list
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

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Import routes
import apiRoutes from './routes/api.js';

// Mount routes
app.use('/api', apiRoutes);

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

export { app, GPUs };