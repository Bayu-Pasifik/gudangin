"""Reusable modules, each built once and placed as linked duplicates."""

from lib import build_mesh

RACK_LENGTH = 2.4
RACK_DEPTH = 1.0
RACK_HEIGHT = 4.0
SHELF_LEVELS = (0.2, 1.5, 2.8)
PALLET_HEIGHT = 0.15


def rack(scene):
    parts = []
    half_x, half_y = RACK_DEPTH / 2 - 0.05, RACK_LENGTH / 2 - 0.05
    for x in (-half_x, half_x):
        for y in (-half_y, half_y):
            parts.append(((0.09, 0.09, RACK_HEIGHT), (x, y, RACK_HEIGHT / 2), "steel", 0.015))
    for level in SHELF_LEVELS:
        for x in (-half_x, half_x):
            parts.append(((0.07, RACK_LENGTH - 0.14, 0.1), (x, 0, level - 0.08), "safety", 0.012))
        parts.append(((RACK_DEPTH - 0.1, RACK_LENGTH - 0.14, 0.04), (0, 0, level - 0.02),
                      "concrete", 0))
    return build_mesh(scene, "rack_module", parts)


def pallet(scene):
    parts = []
    for y in (-0.42, -0.21, 0.0, 0.21, 0.42):
        parts.append(((1.2, 0.15, 0.025), (0, y, 0.1375), "wood", 0.006))
    for x in (-0.53, 0.0, 0.53):
        parts.append(((0.12, 0.99, 0.1), (x, 0, 0.075), "wood", 0.008))
        parts.append(((0.14, 0.99, 0.025), (x, 0, 0.0125), "wood", 0))
    return build_mesh(scene, "pallet_module", parts)


def box(scene, name, size):
    """Cardboard box with its origin at the bottom face."""
    width, depth, height = size
    parts = [
        (size, (0, 0, height / 2), "cardboard", 0.025),
        ((width * 0.18, depth + 0.006, 0.012), (0, 0, height), "paper", 0),
        ((width * 0.3, 0.008, height * 0.22), (-width * 0.2, -depth / 2, height * 0.5), "paper", 0),
    ]
    return build_mesh(scene, name, parts)


def box_variants(scene):
    return [
        box(scene, "box_small_module", (0.4, 0.4, 0.32)),
        box(scene, "box_medium_module", (0.55, 0.48, 0.45)),
        box(scene, "box_large_module", (0.7, 0.6, 0.55)),
    ]


def crate(scene):
    """Insulated crate for the cold room, origin at the bottom face."""
    parts = [
        ((0.55, 0.48, 0.4), (0, 0, 0.2), "paper", 0.05),
        ((0.57, 0.5, 0.06), (0, 0, 0.3), "cyan", 0.012),
    ]
    return build_mesh(scene, "crate_module", parts)


def railing(scene):
    parts = [((0.09, 0.09, 1.0), (0, y, 0.5), "safety", 0.02) for y in (-0.95, 0.95)]
    parts += [((0.06, 1.9, 0.07), (0, 0, z), "safety", 0.015) for z in (0.55, 0.95)]
    return build_mesh(scene, "railing_module", parts)
