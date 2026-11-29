"""Static geometry per area: floor, dock and scan station."""

from lib import build_mesh, place

FLOOR_START, FLOOR_END = -14.0, 32.0
DOCK_Y = 0.0
SCAN_Y = 18.0
CONVEYOR_X = 1.7
CONVEYOR_TOP = 0.8


def floor(scene):
    length = FLOOR_END - FLOOR_START
    middle = (FLOOR_END + FLOOR_START) / 2
    place(scene, "floor_main",
          build_mesh(scene, "floor_main", [((16, length, 0.2), (0, middle, -0.1), "concrete", 0)]))
    parts = [((0.12, length, 0.01), (x, middle, 0.005), "warn", 0) for x in (-2.6, 2.6)]
    y = FLOOR_START + 1.0
    while y < FLOOR_END - 1.0:
        parts.append(((0.1, 0.9, 0.01), (0, y, 0.005), "paper", 0))
        y += 1.8
    parts += [((4.8, 0.16, 0.012), (0, y_line, 0.006), "safety", 0)
              for y_line in (DOCK_Y + 2.0, SCAN_Y - 3.5)]
    place(scene, "floor_marking", build_mesh(scene, "floor_marking", parts))


def dock(scene):
    wall = [((1.0, 0.4, 5.0), (x, DOCK_Y, 2.5), "steel", 0.04) for x in (-3.1, 3.1, -7.5, 7.5)]
    wall.append(((16, 0.4, 1.2), (0, DOCK_Y, 4.6), "steel", 0.04))
    # Side doors stay closed; the centre opening is the camera entrance.
    for side in (-1, 1):
        for i in range(11):
            wall.append(((3.45, 0.12, 0.34), (side * 5.3, DOCK_Y, 0.18 + i * 0.365),
                         "concrete", 0.04))
    place(scene, "dock_wall", build_mesh(scene, "dock_wall", wall))

    trim = []
    for center, half in ((0.0, 2.55), (-5.3, 1.75), (5.3, 1.75)):
        for x in (center - half, center + half):
            trim.append(((0.14, 0.5, 4.0), (x, DOCK_Y, 2.0), "safety", 0.03))
            trim.append(((0.3, 0.25, 0.5), (x, DOCK_Y - 0.35, 0.45), "dark", 0.05))
        trim.append(((half * 2 + 0.14, 0.5, 0.16), (center, DOCK_Y, 4.05), "safety", 0.03))
    trim.append(((1.4, 0.06, 0.3), (0, DOCK_Y - 0.24, 4.6), "cyan", 0.02))
    place(scene, "dock_frame", build_mesh(scene, "dock_frame", trim))


def scan(scene):
    x, top = CONVEYOR_X, CONVEYOR_TOP
    belt = [((0.9, 10.0, 0.08), (x, SCAN_Y, top - 0.04), "dark", 0.02)]
    for side in (-0.5, 0.5):
        belt.append(((0.08, 10.1, 0.18), (x + side, SCAN_Y, top - 0.03), "steel", 0.02))
    for i in range(6):
        for side in (-0.42, 0.42):
            belt.append(((0.09, 0.09, top - 0.1), (x + side, SCAN_Y - 4.6 + i * 1.84,
                         (top - 0.1) / 2), "steel", 0.015))
    place(scene, "conveyor_scan", build_mesh(scene, "conveyor_scan", belt))

    gate = [((0.18, 0.5, 1.9), (x + s * 0.75, SCAN_Y, 0.95), "safety", 0.05) for s in (-1, 1)]
    gate.append(((1.68, 0.5, 0.26), (x, SCAN_Y, 2.0), "safety", 0.06))
    gate += [((0.03, 0.12, 1.0), (x + s * 0.65, SCAN_Y, 1.3), "cyan", 0.008) for s in (-1, 1)]
    gate.append(((1.0, 0.12, 0.03), (x, SCAN_Y, 1.86), "cyan", 0.008))
    gate.append(((0.01, 0.02, 0.004), (x, SCAN_Y, top + 0.004), "cyan", 0))
    gate.append(((0.8, 0.02, 0.006), (x, SCAN_Y, top + 0.004), "cyan", 0))
    place(scene, "scanner_gate", build_mesh(scene, "scanner_gate", gate))

    desk = [
        ((0.7, 1.2, 0.07), (-1.9, SCAN_Y + 1.2, 0.9), "paper", 0.02),
        ((0.55, 1.0, 0.84), (-1.9, SCAN_Y + 1.2, 0.43), "steel", 0.04),
        ((0.07, 0.07, 0.35), (-2.05, SCAN_Y + 1.2, 1.1), "dark", 0.015),
        ((0.08, 0.75, 0.48), (-2.05, SCAN_Y + 1.2, 1.45), "dark", 0.025),
        ((0.012, 0.66, 0.39), (-2.0, SCAN_Y + 1.2, 1.45), "cyan", 0),
    ]
    place(scene, "scan_desk", build_mesh(scene, "scan_desk", desk))
