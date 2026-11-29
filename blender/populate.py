"""Places linked duplicates of the modules and the objects the web app animates."""

import random

import lib
import modules
import vehicles
from stations import CONVEYOR_TOP, CONVEYOR_X, DOCK_IN_Y, DOCK_OUT_Y
from zones import BRANCH_Y, SORT_END, SORT_START, SORT_X

INNER, OUTER, STEP = 4.2, 6.4, 2.5
# (first y, count, row x offsets, stacked levels)
RACK_BLOCKS = [
    (9.2, 7, (INNER,), (0.0,)),
    (29.0, 6, (INNER,), (0.0, modules.RACK_HEIGHT)),
    (29.0, 6, (OUTER,), (0.0,)),
    (59.0, 6, (INNER,), (0.0,)),
]
PALLET_SPOTS = [
    (4.6, -3.0), (6.0, -4.6), (-4.2, 2.8), (-4.2, 4.6), (-5.8, 3.6), (4.3, 3.0), (4.3, 5.0),
    (-4.3, 90.0), (-4.3, 109.0), (-5.9, 110.5), (4.3, 108.5), (4.3, 111.0), (-4.3, 112.5),
]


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
    crate, railing = modules.crate(scene), modules.railing(scene)

    def put(prefix, mesh, location):
        return lib.place(scene, name(prefix), mesh, location)

    for first, count, offsets, levels in RACK_BLOCKS:
        for x in [side * offset for offset in offsets for side in (-1, 1)]:
            for i in range(count):
                y = first + i * STEP
                for base in levels:
                    put("rack_a", rack, (x, y, base))
                    for level in modules.SHELF_LEVELS:
                        for slot in (-0.55, 0.55):
                            # Outer rows are mostly hidden, so they carry fewer boxes.
                            if rng.random() < (0.55 if abs(x) < 5 else 0.25):
                                put("box", rng.choice(boxes), (x, y + slot, base + level))

    for x, y in PALLET_SPOTS:
        put("pallet", pallet, (x, y, 0))
        for dx in (-0.29, 0.29):
            if rng.random() < 0.85:
                base = (x + dx, y + rng.uniform(-0.1, 0.1), modules.PALLET_HEIGHT)
                put("box", boxes[1], base)
                if rng.random() < 0.5:
                    put("box", boxes[0], (base[0], base[1], base[2] + 0.45))

    for x in (-3.9, 3.9):
        for y in (47.0, 49.0, 51.0, 53.0):
            put("pallet", pallet, (x, y, 0))
            for dx in (-0.29, 0.29):
                put("crate", crate, (x + dx, y, modules.PALLET_HEIGHT))
                if rng.random() < 0.5:
                    put("crate", crate, (x + dx, y, modules.PALLET_HEIGHT + 0.4))

    for y in (10.0, 12.0, 62.0, 68.0, 105.0):
        put("railing", railing, (-3.0, y, 0))
    for y in BRANCH_Y:
        put("box", boxes[0], (SORT_X + 2.2, y, CONVEYOR_TOP - 0.02))
        put("box", boxes[1], (SORT_X + 3.4, y, CONVEYOR_TOP - 0.02))
    moving(scene, boxes, rng)


def moving(scene, boxes, rng):
    """Objects the web app animates; their names start with moving_, forklift_ or truck_."""
    for i in range(5):
        lib.place(scene, "moving_scan_%02d" % (i + 1), boxes[rng.randrange(2)],
                  (CONVEYOR_X, 13.6 + i * 2.0, CONVEYOR_TOP))
    for i in range(7):
        lib.place(scene, "moving_sort_%02d" % (i + 1), boxes[rng.randrange(2)],
                  (SORT_X, SORT_START + 1.0 + i * (SORT_END - SORT_START) / 7, CONVEYOR_TOP))
    lib.place(scene, "forklift_01", vehicles.forklift(scene), (2.7, 66.0, 0))
    lib.place(scene, "truck_in", vehicles.truck(scene, "truck_in_module", -1, False),
              (-5.3, DOCK_IN_Y - 0.9, 0))
    lib.place(scene, "truck_out", vehicles.truck(scene, "truck_out_module", 1, True),
              (0.0, DOCK_OUT_Y + 0.8, 0))
