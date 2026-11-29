// Checks the warehouse GLB against the budgets in CLAUDE.md.
import { readFileSync } from 'node:fs';

const MAX_BYTES = 4 * 1024 * 1024;
const MAX_TRIANGLES = 80_000;
const tour = JSON.parse(readFileSync('src/data/tour.json', 'utf8'));
const REQUIRED_NODES = [
  ...tour.stations.flatMap((station) => [station.camera.target, station.camera.look]),
  'forklift_01',
  'truck_in',
  'truck_out',
];

const path = process.argv[2] ?? 'public/models/warehouse.glb';
const file = readFileSync(path);
const gltf = JSON.parse(file.subarray(20, 20 + file.readUInt32LE(12)).toString('utf8'));
const names = new Set(gltf.nodes.map((node) => node.name));

const trianglesOf = (mesh) =>
  mesh.primitives.reduce((sum, p) => sum + gltf.accessors[p.indices].count / 3, 0);
const triangles = gltf.nodes
  .filter((node) => node.mesh !== undefined)
  .reduce((sum, node) => sum + trianglesOf(gltf.meshes[node.mesh]), 0);

const errors = [];
if (file.length > MAX_BYTES) errors.push(`size ${file.length} over ${MAX_BYTES}`);
if (triangles > MAX_TRIANGLES) errors.push(`triangles ${triangles} over ${MAX_TRIANGLES}`);
if (!gltf.extensionsUsed?.includes('KHR_draco_mesh_compression')) errors.push('Draco missing');
if (gltf.cameras?.length) errors.push('GLB contains cameras');
for (const name of REQUIRED_NODES) if (!names.has(name)) errors.push(`node missing: ${name}`);

console.log({
  bytes: file.length,
  triangles,
  nodes: gltf.nodes.length,
  meshes: gltf.meshes.length,
  materials: gltf.materials.length,
});
console.log(errors.length ? errors : 'OK');
process.exit(errors.length ? 1 : 0);
