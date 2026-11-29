"""Shared helpers: materials, beveled boxes, smooth meshes and instances."""

import bpy
import bmesh
from mathutils import Matrix, Vector

# Hex values follow docs/STYLE.md; wood and cardboard are the "kayu muda" tones.
PALETTE = {
    "steel": ("#2B3947", 0.6, 0.0),
    "concrete": ("#C9D1D8", 0.85, 0.0),
    "paper": ("#F4F1EA", 0.8, 0.0),
    "cardboard": ("#D2AF84", 0.8, 0.0),
    "wood": ("#B98F63", 0.85, 0.0),
    "safety": ("#FF7A1A", 0.6, 0.0),
    "warn": ("#F2C94C", 0.7, 0.0),
    "dark": ("#0F1720", 0.7, 0.0),
    "cyan": ("#38D0E0", 0.6, 2.0),
}

BEVEL_WEIGHT = 50


def _linear(channel):
    return channel / 12.92 if channel <= 0.04045 else ((channel + 0.055) / 1.055) ** 2.4


def material(name):
    key = "mat_" + name
    found = bpy.data.materials.get(key)
    if found:
        return found
    hex_code, roughness, emission = PALETTE[name]
    color = [_linear(int(hex_code[i:i + 2], 16) / 255) for i in (1, 3, 5)] + [1.0]
    mat = bpy.data.materials.new(key)
    if not mat.node_tree:
        mat.use_nodes = True
    shader = next(n for n in mat.node_tree.nodes if n.type == "BSDF_PRINCIPLED")
    shader.inputs["Base Color"].default_value = color
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = 0.0
    if emission:
        shader.inputs["Emission Color"].default_value = color
        shader.inputs["Emission Strength"].default_value = emission
    mat.diffuse_color = color
    return mat


def _box_mesh(size, center, slot, bevel):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.transform(bm, matrix=Matrix.Diagonal(Vector(size)).to_4x4(), verts=bm.verts)
    if bevel:
        offset = min(bevel, min(size) * 0.3)
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=offset, segments=1,
                        affect="EDGES", profile=0.5)
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    for face in bm.faces:
        face.material_index = slot
        face.smooth = True
    mesh = bpy.data.meshes.new("tmp_box")
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def _wheel_mesh(size, center, slot):
    """Low-poly wheel with its axle along X; size is (width, diameter, diameter)."""
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=14, radius1=size[1] / 2,
                          radius2=size[1] / 2, depth=size[0])
    rims = [e for e in bm.edges if any(len(f.verts) > 4 for f in e.link_faces)]
    bmesh.ops.bevel(bm, geom=rims, offset=0.035, segments=1, affect="EDGES", profile=0.5)
    bmesh.ops.rotate(bm, verts=bm.verts, matrix=Matrix.Rotation(1.5707963, 3, "Y"))
    bmesh.ops.translate(bm, vec=Vector(center), verts=bm.verts)
    for face in bm.faces:
        face.material_index = slot
        face.smooth = True
    mesh = bpy.data.meshes.new("tmp_wheel")
    bm.to_mesh(mesh)
    bm.free()
    return mesh


def build_mesh(scene, name, parts):
    """Merge parts [(size, center, material, bevel)] into one smooth, weighted-normal mesh.

    A bevel of "wheel" turns that part into a cylinder.
    """
    names = []
    bm = bmesh.new()
    for size, center, mat_name, bevel in parts:
        if mat_name not in names:
            names.append(mat_name)
        slot = names.index(mat_name)
        piece = (_wheel_mesh(size, center, slot) if bevel == "wheel"
                 else _box_mesh(size, center, slot, bevel))
        bm.from_mesh(piece)
        bpy.data.meshes.remove(piece)
    raw = bpy.data.meshes.new(name + "_raw")
    bm.to_mesh(raw)
    bm.free()
    for mat_name in names:
        raw.materials.append(material(mat_name))

    # Applied once on the module so linked duplicates keep sharing one mesh.
    temp = bpy.data.objects.new(name + "_tmp", raw)
    scene.collection.objects.link(temp)
    modifier = temp.modifiers.new("weighted", "WEIGHTED_NORMAL")
    modifier.weight = BEVEL_WEIGHT
    depsgraph = bpy.context.evaluated_depsgraph_get()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(depsgraph))
    bpy.data.objects.remove(temp)
    bpy.data.meshes.remove(raw)
    mesh.name = name
    return mesh


def place(scene, name, mesh, location=(0, 0, 0)):
    obj = bpy.data.objects.new(name, mesh)
    obj.location = location
    scene.collection.objects.link(obj)
    return obj


def empty(scene, name, location):
    obj = bpy.data.objects.new(name, None)
    obj.location = location
    obj.empty_display_size = 0.4
    scene.collection.objects.link(obj)
    return obj
