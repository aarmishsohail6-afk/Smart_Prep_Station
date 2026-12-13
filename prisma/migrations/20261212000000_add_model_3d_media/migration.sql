-- Allow 3D model files (GLB/GLTF/USDZ) as product media
ALTER TYPE "MediaType" ADD VALUE IF NOT EXISTS 'MODEL_3D';
