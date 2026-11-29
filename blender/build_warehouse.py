"""Build the warehouse and export public/models/warehouse.glb.

Run inside Blender (also works through Blender MCP):
    exec(open(r"<repo>/blender/build_warehouse.py").read(), {"ROOT": r"<repo>"})
Blender is Z-up; the corridor runs along +Y, which glTF/three.js reads as -Z.
"""

import os
import sys

import bpy

ROOT = globals().get("ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, "blender"))
for cached in ("lib", "modules", "stations", "zones", "vehicles", "populate"):
    sys.modules.pop(cached, None)

import lib
import populate
import stations
import zones

SCENE_NAME = "gudang"
# Camera position and look-at point per station, in the order of src/data/tour.json.
CAMERA_POINTS = [
    ("00_hero", (0.8, -16.0, 3.8), (-0.8, 0.0, 2.0)),
    ("01_dock", (-1.0, -7.5, 2.4), (0.6, 1.5, 1.6)),
    ("02_scan", (-1.1, 13.0, 2.3), (1.2, 18.4, 1.1)),
    ("03_storage", (-0.8, 29.0, 4.8), (1.2, 38.0, 3.6)),
    ("04_cold", (-0.9, 46.8, 2.2), (1.2, 52.0, 1.3)),
    ("05_picking", (-1.3, 60.0, 2.7), (1.8, 66.0, 1.2)),
    ("06_packing", (-1.3, 75.5, 2.6), (1.8, 80.5, 1.0)),
    ("07_sort", (-1.8, 89.5, 3.4), (1.6, 97.0, 0.8)),
    ("08_loading", (-1.8, 108.0, 3.0), (0.4, 119.0, 1.5)),
    ("09_summary", (-48.0, 46.0, 66.0), (0.0, 62.0, 0.0)),
]


def fresh_scene():
    """Rebuild only our own scene so the user's other scenes stay untouched."""
    old = bpy.data.scenes.get(SCENE_NAME)
    if old:
        old.name = SCENE_NAME + "_old"
    scene = bpy.data.scenes.new(SCENE_NAME)
    if old:
        for obj in list(old.collection.all_objects):
            bpy.data.objects.remove(obj)
        bpy.data.scenes.remove(old)
        for mesh in [m for m in bpy.data.meshes if m.users == 0]:
            bpy.data.meshes.remove(mesh)
        for mat in [m for m in bpy.data.materials if m.users == 0 and m.name.startswith("mat_")]:
            bpy.data.materials.remove(mat)
    bpy.context.window.scene = scene
    return scene


def build():
    scene = fresh_scene()
    stations.floor(scene)
    stations.shell(scene)
    stations.dock(scene, "in", stations.DOCK_IN_Y)
    stations.dock(scene, "out", stations.DOCK_OUT_Y)
    stations.scan(scene)
    zones.cold_room(scene)
    zones.packing(scene)
    zones.sort(scene)
    populate.populate(scene)
    for slug, position, look in CAMERA_POINTS:
        lib.empty(scene, "station_" + slug, position)
        lib.empty(scene, "look_" + slug, look)
    return scene


def export():
    target = os.path.join(ROOT, "public", "models", "warehouse.glb")
    os.makedirs(os.path.dirname(target), exist_ok=True)
    bpy.ops.export_scene.gltf(
        filepath=target, export_format="GLB", use_active_scene=True, export_apply=True,
        export_cameras=False, export_lights=False,
        export_draco_mesh_compression_enable=True,
        export_draco_position_quantization=14, export_draco_normal_quantization=12)
    return target


build()
print("exported", export())
