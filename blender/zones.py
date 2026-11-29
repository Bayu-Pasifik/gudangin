"""Static geometry: cold room, packing tables and sorting conveyor."""

from lib import build_mesh, place
from stations import CONVEYOR_TOP, conveyor_parts

COLD_START, COLD_END = 45.0, 55.0
PACK_Y = (77.5, 80.5, 83.5)
SORT_X, SORT_START, SORT_END = 1.5, 88.0, 104.0
BRANCH_Y = (92.5, 97.0, 101.5)


def cold_room(scene):
    parts = []
    for y in (COLD_START, COLD_END):
        parts += [((2.8, 0.25, 3.6), (x, y, 1.8), "paper", 0.05) for x in (-3.6, 3.6)]
        parts.append(((4.4, 0.25, 0.4), (0, y, 3.4), "paper", 0.05))
        parts += [((0.1, 0.32, 3.2), (x, y, 1.6), "cyan", 0.02) for x in (-2.2, 2.2)]
        parts.append(((4.4, 0.32, 0.1), (0, y, 3.18), "cyan", 0.02))
    length, middle = COLD_END - COLD_START, (COLD_START + COLD_END) / 2
    parts += [((0.25, length, 3.6), (x, middle, 1.8), "paper", 0.05) for x in (-5.0, 5.0)]
    # Cooling units hanging inside the side walls.
    for x in (-4.65, 4.65):
        for y in (middle - 2.5, middle + 2.5):
            inner = x - 0.24 if x > 0 else x + 0.24
            parts.append(((0.45, 1.8, 0.7), (x, y, 2.9), "steel", 0.08))
            parts += [((0.04, 0.6, 0.45), (inner, y + dy, 2.9), "cyan", 0.015)
                      for dy in (-0.45, 0.45)]
    parts.append(((0.14, length - 0.6, 0.012), (-3.0, middle, 0.008), "cyan", 0))
    place(scene, "cold_room", build_mesh(scene, "cold_room", parts))


def _table(x, y):
    parts = [((1.1, 1.9, 0.08), (x, y, 0.9), "paper", 0.025)]
    parts += [((0.09, 0.09, 0.86), (x + dx, y + dy, 0.43), "steel", 0.015)
              for dx in (-0.45, 0.45) for dy in (-0.82, 0.82)]
    parts.append(((0.95, 1.7, 0.05), (x, y, 0.3), "steel", 0.012))
    # Open carton: bottom, four walls and two raised flaps.
    parts.append(((0.55, 0.65, 0.03), (x, y - 0.3, 0.955), "cardboard", 0.008))
    parts += [((0.04, 0.65, 0.34), (x + s * 0.26, y - 0.3, 1.11), "cardboard", 0.012)
              for s in (-1, 1)]
    parts += [((0.55, 0.04, 0.34), (x, y - 0.3 + s * 0.31, 1.11), "cardboard", 0.012)
              for s in (-1, 1)]
    parts += [((0.2, 0.63, 0.025), (x + s * 0.37, y - 0.3, 1.29), "cardboard", 0.006)
              for s in (-1, 1)]
    parts.append(((0.18, 0.3, 0.16), (x - 0.2, y + 0.45, 1.02), "safety", 0.05))
    parts.append(((0.06, 0.45, 0.32), (x + 0.4, y + 0.55, 1.2), "dark", 0.02))
    parts.append(((0.012, 0.39, 0.26), (x + 0.365, y + 0.55, 1.2), "cyan", 0))
    return parts


def packing(scene):
    parts = []
    for y in PACK_Y:
        parts += _table(2.4, y)
        # Flat cartons waiting beside each table.
        parts += [((1.0, 1.3, 0.05), (4.5, y, 0.08 + i * 0.09), "cardboard", 0.012)
                  for i in range(5)]
    parts += _table(-4.0, PACK_Y[1])
    place(scene, "packing_tables", build_mesh(scene, "packing_tables", parts))


def sort(scene):
    top = CONVEYOR_TOP
    belt = conveyor_parts(SORT_X, SORT_START, SORT_END)
    for y, colour in zip(BRANCH_Y, ("safety", "cyan", "warn")):
        belt.append(((3.8, 0.8, 0.08), (SORT_X + 2.45, y, top - 0.06), "dark", 0.02))
        belt += [((3.8, 0.07, 0.16), (SORT_X + 2.45, y + s * 0.44, top - 0.05), "steel", 0.018)
                 for s in (-1, 1)]
        belt += [((0.09, 0.09, top - 0.12), (SORT_X + dx, y + s * 0.38, (top - 0.12) / 2),
                  "steel", 0.015) for dx in (1.3, 4.0) for s in (-1, 1)]
        belt.append(((1.0, 1.2, 0.6), (SORT_X + 5.0, y, 0.3), colour, 0.08))
        belt.append(((0.1, 0.5, 0.1), (SORT_X + 0.62, y - 0.55, top + 0.08), "safety", 0.03))
    place(scene, "conveyor_sort", build_mesh(scene, "conveyor_sort", belt))
