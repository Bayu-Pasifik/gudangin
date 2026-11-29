"""Build the warehouse prototype and export public/models/warehouse.glb.

Run inside Blender (also works through Blender MCP):
    exec(open(r"<repo>/blender/build_warehouse.py").read(), {"ROOT": r"<repo>"})
Blender is Z-up; the corridor runs along +Y, which glTF/three.js reads as -Z.
"""

import os
import random
import sys

import bpy

ROOT = globals().get("ROOT") or os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.dont_write_bytecode = True
sys.path.insert(0, os.path.join(ROOT, "blender"))
for cached in ("lib", "modules", "stations"):
    sys.modules.pop(cached, None)

import lib
import modules
import stations

SCENE_NAME = "gudang"
RACK_ROWS_X = (-6.4, -4.2, 4.2, 6.4)
RACK_START, RACK_COUNT, RACK_STEP = 9.2, 9, 2.5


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


class Namer:
    def __init__(self):
        self.counts = {}

    def __call__(self, prefix):
        self.counts[prefix] = self.counts.get(prefix, 0) + 1
        return "%s_%02d" % (prefix, self.counts[prefix])


def populate(scene):
    rng = random.Random(20261129)
    name = Namer()
    rack, pallet = modules.rack(scene), modules.pallet(scene)
    boxes = modules.box_variants(scene)
    railing = modules.railing(scene)

    for x in RACK_ROWS_X:
        for i in range(RACK_COUNT):
            y = RACK_START + i * RACK_STEP
            lib.place(scene, name("rack_a"), rack, (x, y, 0))
            for level in modules.SHELF_LEVELS:
                for slot in (-0.55, 0.55):
                    # Outer rows are mostly hidden, so they carry fewer boxes.
                    if rng.random() < (0.75 if abs(x) < 5 else 0.35):
                        lib.place(scene, name("box"), rng.choice(boxes), (x, y + slot, level))

    staging = [(-4.4, -3.4), (-6.0, -2.4), (4.6, -3.0), (-4.2, 2.6), (-4.2, 4.4),
               (-5.8, 3.4), (4.3, 3.0), (4.3, 5.0)]
    for x, y in staging:
        lib.place(scene, name("pallet"), pallet, (x, y, 0))
        for dx in (-0.29, 0.29):
            if rng.random() < 0.85:
                base = (x + dx, y + rng.uniform(-0.1, 0.1), modules.PALLET_HEIGHT)
                lib.place(scene, name("box"), boxes[1], base)
                if rng.random() < 0.5:
                    lib.place(scene, name("box"), boxes[0], (base[0], base[1], base[2] + 0.45))

    for y in (10.0, 12.0, 24.5, 26.5):
        lib.place(scene, name("railing"), railing, (-3.0, y, 0))
    for y in (13.8, 15.5, 17.9, 20.4, 22.2):
        lib.place(scene, name("box"), boxes[rng.randrange(2)],
                  (stations.CONVEYOR_X, y, stations.CONVEYOR_TOP))


def build():
    scene = fresh_scene()
    stations.floor(scene)
    stations.dock(scene)
    stations.scan(scene)
    populate(scene)
    lib.empty(scene, "station_00_hero", (0.8, -13.5, 3.6))
    lib.empty(scene, "look_00_hero", (0.0, 0.0, 2.2))
    lib.empty(scene, "station_01_dock", (-1.0, -7.5, 2.4))
    lib.empty(scene, "look_01_dock", (0.6, 1.5, 1.6))
    lib.empty(scene, "station_02_scan", (-1.1, 13.0, 2.3))
    lib.empty(scene, "look_02_scan", (1.2, 18.4, 1.1))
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
