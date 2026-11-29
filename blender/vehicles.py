"""Forklift and trucks. They are moved by the web app, so each stays one object."""

from lib import build_mesh


def forklift(scene):
    """Origin on the ground at the centre, forks towards +Y."""
    parts = [
        ((1.15, 1.5, 0.55), (0, -0.15, 0.62), "safety", 0.1),
        ((1.1, 0.45, 0.45), (0, -0.78, 1.05), "safety", 0.14),
        ((0.5, 0.4, 0.14), (0, -0.4, 1.0), "dark", 0.05),
        ((0.1, 0.1, 0.4), (0, 0.15, 1.1), "dark", 0.03),
        ((1.12, 1.15, 0.07), (0, -0.15, 2.15), "dark", 0.025),
        ((0.08, 0.08, 0.06), (0, -0.6, 2.22), "cyan", 0.015),
    ]
    parts += [((0.07, 0.07, 1.25), (x, y, 1.52), "dark", 0.015)
              for x in (-0.5, 0.5) for y in (-0.65, 0.35)]
    parts += [((0.09, 0.12, 2.3), (x, 0.7, 1.35), "steel", 0.02) for x in (-0.36, 0.36)]
    parts += [((0.8, 0.07, 0.1), (0, 0.72, z), "steel", 0.018) for z in (0.45, 1.25, 2.45)]
    parts += [((0.13, 1.05, 0.06), (x, 1.28, 0.2), "dark", 0.012) for x in (-0.28, 0.28)]
    parts += [((0.24, 0.52, 0.52), (x, y, 0.26), "dark", "wheel")
              for x in (-0.6, 0.6) for y in (-0.65, 0.38)]
    return build_mesh(scene, "forklift_module", parts)


def truck(scene, name, direction, cargo):
    """Origin on the ground below the rear door; the body extends along direction * Y."""
    def at(x, y, z):
        return (x, y * direction, z)

    parts = [
        ((2.7, 5.4, 0.12), at(0, 2.7, 0.8), "steel", 0.03),
        ((2.7, 5.4, 0.12), at(0, 2.7, 3.3), "paper", 0.04),
        ((2.7, 0.12, 2.5), at(0, 5.35, 2.05), "paper", 0.04),
        ((2.2, 7.2, 0.25), at(0, 3.9, 0.62), "dark", 0.05),
        ((2.5, 1.7, 2.1), at(0, 6.5, 1.8), "safety", 0.25),
        ((2.2, 0.06, 0.75), at(0, 7.36, 2.25), "dark", 0.02),
        ((2.54, 0.8, 0.6), at(0, 6.65, 2.3), "dark", 0.04),
        ((2.4, 0.25, 0.3), at(0, 7.4, 0.75), "steel", 0.08),
    ]
    for x in (-1.3, 1.3):
        parts.append(((0.1, 5.4, 2.5), at(x, 2.7, 2.05), "paper", 0.03))
        parts.append(((0.02, 5.0, 0.18), at(x * 1.045, 2.7, 1.5), "safety", 0))
        parts.append(((0.14, 0.14, 2.6), at(x, 0.05, 2.05), "steel", 0.03))
    parts += [((0.34, 0.86, 0.86), at(x, y, 0.43), "dark", "wheel")
              for x in (-1.15, 1.15) for y in (0.9, 1.9, 6.4)]
    if cargo:
        parts += [((0.9, 0.8, 0.75), at(x, y, 1.24), "cardboard", 0.05)
                  for x in (-0.62, 0.45) for y in (3.7, 4.65)]
        parts.append(((0.8, 0.7, 0.6), at(-0.6, 4.65, 1.94), "cardboard", 0.05))
    return build_mesh(scene, name, parts)
