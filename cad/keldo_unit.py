"""Keldo chair-side unit, concept CAD. Millimetres. X right, Y up, Z toward the patient.

Board envelopes match Raspberry Pi's published STEP files for the Compute Module 5
(55 x 40 x 4.62) and Camera Module 3 Wide (25 x 23.86 x 11.4). The other boards are allowances.
"""
import cadquery as cq
import numpy as np
from scipy.spatial import ConvexHull

W, H, D = 122, 78, 44
WALL = 2.2
EYE_Y = 2


def slab(w, h, d, r, z=0, x=0, y=0):
    return cq.Workplane("XY", origin=(x, y, z)).rect(w, h).extrude(d).edges("|Z").fillet(r)


def disc(r, d, z=0, x=0, y=0):
    return cq.Workplane("XY", origin=(x, y, z)).circle(r).extrude(d)


def hull(points):
    p = np.array(points, float)
    c = p.mean(0)
    faces = []
    for tri in ConvexHull(p).simplices:
        a, b, d = p[tri]
        if np.dot(np.cross(b - a, d - a), a - c) < 0:
            b, d = d, b
        wire = cq.Wire.makePolygon([cq.Vector(*v) for v in (a, b, d)], close=True)
        faces.append(cq.Face.makeFromWires(wire))
    return cq.Workplane(obj=cq.Solid.makeSolid(cq.Shell.makeShell(faces)))


parts = {}
outer = slab(W, H, D, 34, -D / 2).faces("<Z").edges().fillet(12).faces(">Z").edges().fillet(5)
cavity = slab(W - 2 * WALL, H - 2 * WALL, D - 2 * WALL, 31, -D / 2 + WALL)
body = outer.cut(cavity)
front = body.intersect(cq.Workplane("XY", origin=(0, 0, 24)).box(300, 300, 60))
back = body.intersect(cq.Workplane("XY", origin=(0, 0, -36)).box(300, 300, 60))
window_cut = slab(106, 62, 6, 28, D / 2 - 2.6)
front = front.cut(window_cut)
vents = cq.Workplane("XY", origin=(0, 18, -D / 2 - 1)).rarray(7, 1, 7, 1).slot2D(12, 2.4, 90).extrude(8)
socket = cq.Workplane("XZ", origin=(0, -H / 2 + 6, 0)).circle(9.6).extrude(12)
parts["front shell"] = front.cut(socket)
parts["back shell"] = back.cut(vents).cut(socket)

window = slab(105.2, 61.2, 2, 27.6, D / 2 - 2.6).cut(disc(17.6, 9, D / 2 - 6, y=EYE_Y))
parts["window"] = window

# The eye: a fixed ball with the lens inside, and a lid that rolls down over it.
EZ = D / 2 - 7
ball = cq.Workplane("XY", origin=(0, EYE_Y, EZ)).sphere(14.6)
ball = ball.cut(cq.Workplane("XY", origin=(0, EYE_Y, EZ + 11.6)).circle(20).extrude(20))
ball = ball.cut(cq.Workplane("XY", origin=(0, EYE_Y, EZ)).circle(6.4).extrude(20))
ball = ball.intersect(cq.Workplane("XY", origin=(0, EYE_Y, EZ - 4)).circle(30).extrude(40))
parts["eye"] = ball
parts["lens"] = disc(6.1, 9.4, EZ + 0.6, y=EYE_Y).faces(">Z").edges().fillet(2.4)
lid = cq.Workplane("XY", origin=(0, EYE_Y, EZ)).sphere(16.8).cut(
    cq.Workplane("XY", origin=(0, EYE_Y, EZ)).sphere(15.2))
lid = lid.intersect(cq.Workplane("XZ", origin=(0, EYE_Y + 40, EZ)).rect(60, 60).extrude(40))
parts["eyelid"] = lid

leds = None
for s in (-1, 1):
    for i in range(3):
        d = disc(1.7, 1.2, D / 2 - 3.8, x=s * (25 + 6.2 * i), y=EYE_Y)
        leds = d if leds is None else leds.union(d)
parts["infrared leds"] = leds
parts["status light"] = slab(22, 1.8, 0.8, 0.85, D / 2 - 0.8, y=-22)

cam = slab(25, 23.86, 1.1, 2, EZ - 6.5, y=EYE_Y).union(slab(9, 9, 5, 1, EZ - 5.4, y=EYE_Y))
parts["camera board"] = cam
parts["breathing radar"] = slab(18, 24, 1.2, 1.5, D / 2 - 7.2, x=40, y=EYE_Y).union(
    slab(6.5, 5, 0.9, 0.4, D / 2 - 6, x=40, y=EYE_Y + 5))
parts["speaker"] = disc(12, 5, D / 2 - 10, x=-40, y=EYE_Y).faces(">Z").edges().fillet(1.4)
parts["carrier board"] = slab(92, 56, 1.6, 9, 2.6)
cm5 = slab(55, 40, 1.24, 3, -1.4).union(slab(18, 18, 2, 1, -3.4, x=-8, y=2)).union(
    slab(11, 11, 1.2, 0.6, -2.6, x=15, y=6))
parts["compute module"] = cm5
parts["battery"] = slab(72, 46, 9.5, 4, -17.5)

NECK = 74
ball_joint = cq.Workplane("XY", origin=(0, -H / 2 - 1, 0)).sphere(9)
neck = cq.Workplane("XZ", origin=(0, -H / 2 - 7, 0)).circle(5.5).extrude(NECK)
parts["neck"] = ball_joint.union(neck)
CY = -H / 2 - 7 - NECK
parts["collar"] = cq.Workplane("XZ", origin=(0, CY + 14, 0)).circle(11).extrude(15).edges().fillet(2)

# Clamp opening 58 mm; the screw closes it to about 20 mm.
plate = cq.Workplane("XZ", origin=(-4, CY, 18)).rect(104, 80).extrude(7).edges("|Y").fillet(8)
spine = cq.Workplane("XY", origin=(-52.5, CY - 36, -17)).rect(7, 72).extrude(34)
jaw = cq.Workplane("XZ", origin=(-32, CY - 65, 0)).rect(48, 34).extrude(7).edges("|Y and >X").fillet(8)
hole = cq.Workplane("XZ", origin=(-26, CY - 60, 0)).circle(4).extrude(20)
clamp = plate.union(spine).union(jaw).cut(hole)
parts["clamp"] = clamp
screw = cq.Workplane("XZ", origin=(-26, CY - 40, 0)).circle(3.9).extrude(48)
knob = cq.Workplane("XZ", origin=(-26, CY - 86, 0)).polygon(8, 30).extrude(11).edges("|Y").fillet(3)
parts["clamp screw"] = screw.union(knob)
pads = cq.Workplane("XZ", origin=(-26, CY - 37, 0)).circle(12).extrude(3.5)
parts["clamp pad"] = pads.union(
    cq.Workplane("XZ", origin=(-4, CY - 7, 18)).rect(90, 70).extrude(2).edges("|Y").fillet(6))

# Handpiece. Faceted like folded paper, sized to rest in a closed palm.
def mirror(pts):
    return pts + [(x, y, -z) for x, y, z in pts if z]

belly = hull(mirror([(-22, 0, 0), (24, 0, 0), (-13, -10, 5), (13, -10, 6), (-19, 4, 11), (17, 4, 12),
                     (-4, 14, 0), (7, 12, 0)]))
wings = hull(mirror([(-15, 3, 9), (13, 3, 11), (-20, 13, 26), (-6, 13.5, 29), (0, 8, 6), (4, 11, 0), (-8, 11, 0)]))
neck_p = hull(mirror([(14, -1, 5), (22, 0, 2.5), (33, 27, 1.8), (37.5, 26, 1.4), (15, 9, 3)]))
beak = hull(mirror([(32, 28.5, 1.8), (38, 26, 1.4), (50, 17, 0.5), (35, 23, 1.2)]))
tail = hull(mirror([(-13, -1, 5), (-16, 9, 4), (-46, 28, 0.8), (-43, 30.5, 0.7)]))
crane = belly.union(wings).union(neck_p).union(beak).union(tail)
CRANE = (3, CY + 13.4, 38)  # in front of the neck, clear of the collar
parts["crane"] = crane.translate(CRANE)
parts["crane dock"] = cq.Workplane("XZ", origin=(4, CY + 6, 38)).ellipse(18, 14).extrude(6).cut(
    belly.translate(CRANE))

if __name__ == "__main__":
    asm = cq.Assembly(name="Keldo concept unit")
    for name, p in parts.items():
        v = p.val() if p.size() == 1 else p.combine().val()
        bb = v.BoundingBox()
        print(f"{name:16s} {bb.xlen:6.1f} {bb.ylen:6.1f} {bb.zlen:6.1f}  valid={v.isValid()} vol={v.Volume()/1000:6.1f} cm3")
        asm.add(p, name=name.replace(" ", "_"))
    asm.export("keldo-concept-unit.step")
