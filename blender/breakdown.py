"""The product taken apart in layers, for the Breakdown view of a project page.
blender -b <product>.blend -P breakdown.py -- <halo|instax|jbl|coffee> <out folder> [width] [samples] [cpu threads] [only this part]
Renders every part alone, where it sits when the product is whole, with a camera without perspective.
So the page can slide the parts along their axis and they always look right. <out folder>/plan.json says how far each one goes.
The .blend is only read, never saved."""
import bpy, sys, json, math, os
from mathutils import Vector, Matrix

args = sys.argv[sys.argv.index('--') + 1:]
name, out = args[0], args[1]
W = int(args[2]) if len(args) > 2 else 600
SAMPLES = int(args[3]) if len(args) > 3 else 32
THREADS = int(args[4]) if len(args) > 4 else 0
ONLY = args[5] if len(args) > 5 else ''
os.makedirs(out, exist_ok=True)

exec(open(__file__.replace('breakdown.py', 'plans.py')).read())
P = PLANS[name]
s = bpy.context.scene
s.frame_set(P['frame'])
dg = bpy.context.evaluated_depsgraph_get()

keep = [o for o in s.objects if o.type in {'MESH', 'FONT', 'CURVE'} and not o.hide_render]
def under(o, root):
    while o:
        if o.name == root: return True
        o = o.parent
    return False
keep = [o for o in keep if under(o, P['root'])] if P.get('root') else [o for o in keep if o.name in P['only']]
keep = [o for o in keep if o.name not in P.get('skip', [])]
frozen = []
for o in keep:  # a still copy of every piece, exactly as it is at that frame
    e = o.evaluated_get(dg)
    me = bpy.data.meshes.new_from_object(e, depsgraph=dg)
    if not len(me.polygons): continue
    for i, slot in enumerate(o.material_slots):
        if slot.material and i < len(me.materials): me.materials[i] = slot.material
    c = bpy.data.objects.new('BD_' + o.name, me); c.matrix_world = e.matrix_world.copy()
    c.color = o.color; c.pass_index = o.pass_index
    for k in o.keys():
        try: c[k] = o[k]
        except Exception: pass
    for k in ('camera', 'diffuse', 'glossy', 'transmission', 'volume_scatter', 'shadow'): setattr(c, 'visible_' + k, getattr(o, 'visible_' + k))
    frozen.append((o.name, c))
for o in list(s.objects):
    if o.type != 'LIGHT' or any(x in o.name for x in P.get('off', [])): o.hide_render = True; o.hide_viewport = True
for _, c in frozen: s.collection.objects.link(c)
bpy.context.view_layer.update()

def bounds(objs):
    pts = [c.matrix_world @ Vector(v) for c in objs for v in c.bound_box]
    lo = Vector(min(p[i] for p in pts) for i in range(3)); hi = Vector(max(p[i] for p in pts) for i in range(3))
    return lo, hi
lo, hi = bounds([c for _, c in frozen]); mid = (lo + hi) / 2; H = max(hi - lo)

def owner(n):  # the longest matching name wins, so Tin_Body does not take Tin_Body_Espresso
    hits = [(len(x), k) for k, (pre, _) in P['parts'].items() for x in pre if n.startswith(x)]
    return max(hits)[1] if hits else None
part_of = {n: owner(n) for n, _ in frozen}
# product space: r to its right, f toward the viewer, u up
f = s.camera.evaluated_get(dg).matrix_world.translation - mid; f.z = 0; f.normalize(); r = Vector((-f.y, f.x, 0)); u = Vector((0, 0, 1))

for n, c in frozen:
    move = P.get('spread', {}).get((part_of[n] or '').split(' ')[0])
    if move: c.matrix_world = Matrix.Translation((r * move[0] + f * move[1] + u * move[2]) * H) @ c.matrix_world
bpy.context.view_layer.update()

# the camera looks so that the axis the parts travel on goes straight up on the screen
turn, lift = map(math.radians, P['view'])
if P.get('axis') == 'up': axis = u; floor = f * math.cos(turn) + r * math.sin(turn)
else: axis = f; floor = -u * math.cos(turn) + r * math.sin(turn)
d = (floor * math.cos(lift) + axis * math.sin(lift)).normalized()
up = (axis - d * axis.dot(d)).normalized(); right = up.cross(d)
def flat(p): p = p - mid; return p.dot(right), p.dot(up)
spots = [flat(c.matrix_world @ v.co) for n, c in frozen if part_of[n] for v in c.data.vertices]
x0, x1 = min(p[0] for p in spots), max(p[0] for p in spots); y0, y1 = min(p[1] for p in spots), max(p[1] for p in spots)
pad = .02 * (x1 - x0); x0 -= pad; x1 += pad; y0 -= pad; y1 += pad
cam = bpy.data.objects.new('BD_cam', bpy.data.cameras.new('BD_cam')); s.collection.objects.link(cam); s.camera = cam
cam.data.type = 'ORTHO'; cam.data.sensor_fit = 'HORIZONTAL'; cam.data.ortho_scale = x1 - x0
m = Matrix((right, up, d)).transposed().to_4x4(); m.translation = mid + right * (x0 + x1) / 2 + up * (y0 + y1) / 2 + d * H * 6
cam.matrix_world = m; cam.data.clip_end = H * 30
for where, power in P.get('keys', []):  # extra softboxes: (right, along the axis, toward the camera floor), strength
    k = bpy.data.lights.new('BD_key', 'AREA'); k.energy = power * H * H; k.size = H * 1.8
    ko = bpy.data.objects.new('BD_key', k); s.collection.objects.link(ko); side = floor.cross(axis) * -1
    p = mid + (side * where[0] + axis * where[1] + floor * where[2]).normalized() * H * 3; ko.location = p; ko.rotation_euler = (p - mid).to_track_quat('Z', 'Y').to_euler()

T = (y1 - y0) / (x1 - x0)
s.timeline_markers.clear()
s.render.film_transparent = True; s.render.use_compositing = False; s.render.use_motion_blur = False; s.render.use_border = False
s.render.resolution_x = W; s.render.resolution_y = round(W * T); s.render.resolution_percentage = 100
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
s.cycles.samples = SAMPLES; s.cycles.use_denoising = True
if THREADS: s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = THREADS

plan = {'tall': round(T, 4), 'parts': {}}
for key, (_, go) in P['parts'].items():
    way = (r * go[0] + f * go[1] + u * go[2]) * H
    # how far it travels on the picture, as a share of its width: right, down
    plan['parts'][key] = [round(way.dot(right) / (x1 - x0), 4), round(-way.dot(up) / (x1 - x0), 4)]
if not ONLY or ONLY == list(P['parts'])[0]: json.dump(plan, open(os.path.join(out, 'plan.json'), 'w'), indent=1)
print('LEFT WHOLE', sorted({n for n, _ in frozen if not part_of[n]}))
for key in P['parts']:
    if ONLY and key != ONLY: continue
    for n, c in frozen: c.hide_render = part_of[n] != key
    s.render.filepath = os.path.join(out, key.lower().replace(' ', '-') + '.png'); bpy.ops.render.render(write_still=True)
