"""Halo's step back from the open flower to the whole necklace, one take that goes on from the petals shot.
blender -b HALO_film_9x16_60fps.blend -P halo.py -- <out folder> <from> <to> [scale %]
Picture j (1 to 126) follows collar_0979: the film's own motion comes to rest in 15 frames while the camera
steps back along its line to the flower and the lights go to those of the necklace shot.
Canvas 1660x1560, as wide as the chain gets: pixel (x, y) of the film's 1080x1920 is (x + 282, y) here. The .blend is never saved,
and its compositor stays off because its File Output node writes over the film's own renders."""
import bpy, sys, os
from mathutils import Matrix, Quaternion, Vector
out, a, b, *rest = sys.argv[sys.argv.index('--') + 1:]
T0, N, END, W, H, LEFT = 979, 126, 169, 1660, 1560, 282   # the petals are at rest from 975; the shot cuts at 998
# HALO_necklace_16x9.blend at frame 1460: place, turn and watts of each light, then turn and mix of the sky
NECK = {
    'Luz_noche_fria': ((-9.0046, 3.0, 6.6101), (.77662, -.19921, -.59764, 0), 115),
    'Luz_principal': ((-9.0046, -14.0, 16.6101), (.89018, .38325, -.24637, 0), 1839.44),
    'Luz_sol_detras': ((6.9954, 9.0, 8.6101), (.81579, -.45652, .35507, 0), 1300),
    'Luz_filo': ((12.9954, -4.0, 6.6101), (.7568, .19223, .62475, 0), 1100),
    'Luz_abajo': ((-.0046, -8.0, -8.3899), (.27234, .9622, 0, 0), 700)}
SKY = {'VECTOR_ROTATE': 1.95963, 'MIX': .99243}

s = bpy.context.scene; r = s.render; cam = s.camera; cd = cam.data; focus = cd.dof.focus_object
sky = s.world.node_tree
dials = {t: next(i for n in sky.nodes if n.type == t for i in n.inputs if i.type == 'VALUE' and i.enabled and not i.is_linked
                 and (t != 'MIX' or i.name == 'Factor')) for t in SKY}
petals = [o for o in s.objects if o.name.startswith(('Petalo_', 'Garras_'))]
FOCAL = cd.lens / cd.sensor_height * r.resolution_y

def read(g):
    f = T0 + g; s.frame_set(int(f), subframe=f % 1); dg = bpy.context.evaluated_depsgraph_get()
    m = {o.name: o.evaluated_get(dg).matrix_world.copy() for o in s.objects}
    w = s.world.evaluated_get(dg).node_tree
    return dict(m=m, e={o.name: o.data.energy for o in s.objects if o.type == 'LIGHT'}, stop=cd.dof.aperture_fstop,
                sky={t: w.nodes[d.node.name].inputs[list(d.node.inputs).index(d)].default_value for t, d in dials.items()})

def box(c, pts):
    i = c.inverted(); q = [i @ p for p in pts]
    x = [FOCAL * p.x / -p.z for p in q]; y = [FOCAL * p.y / p.z for p in q]
    return min(x), max(x), min(y), max(y)

now = [read(g) for g in [j - j * j / 60 if j <= 30 else 15 for j in range(N + 2)]]
flower = [now[0]['m'][o.name] @ v.co for o in petals for v in o.data.vertices]
local = now[0]['m']['Centro de la flor'].inverted() @ (sum((Vector(p) for p in flower), Vector()) / len(flower))

def back(m, k, centre):
    c = m.copy(); c.translation = centre + (m.translation - centre) * k; return c

def height(k):
    x = box(back(now[0]['m'][cam.name], k, now[0]['m']['Centro de la flor'] @ local), flower); return x[3] - x[2]

F0 = height(1); takes = []
for j, n in enumerate(now):
    t = min(1, j / N); e = t * t * (3 - 2 * t); want = F0 * (END / F0) ** e; lo, hi = 1, 20
    for _ in range(50):
        k = (lo + hi) / 2; lo, hi = (k, hi) if height(k) > want else (lo, k)
    c = back(n['m'][cam.name], k if j else 1, n['m']['Centro de la flor'] @ local); n['m'][cam.name] = c
    n['focus'] = -(c.inverted() @ n['m'][focus.name].translation).z
    for l, (p, q, w) in NECK.items():
        p0, q0, z = n['m'][l].decompose()
        n['m'][l] = Matrix.LocRotScale(p0.lerp(Vector(p), e), q0.slerp(Quaternion(q).normalized(), e), z)
        n['e'][l] *= (w / n['e'][l]) ** e
    n['sky'] = {t: v + (SKY[t] - v) * e for t, v in n['sky'].items()}

# every animation goes out and the take goes in, one key a picture, so motion blur sees between them
for o in s.objects:
    o.animation_data_clear(); o.constraints.clear()
    if o.type == 'LIGHT': o.data.animation_data_clear()
for o in s.objects: o.parent = None
cd.animation_data_clear(); sky.animation_data_clear(); cd.dof.focus_object = None
r.frame_map_old = r.frame_map_new = 100   # the film stretches its 24 fps keys to 60, these are already at 60
still = lambda n: all(abs(x - y) < 1e-6 for q in now for u, v in zip(q['m'][n], now[0]['m'][n]) for x, y in zip(u, v))
fixed = {o.name for o in s.objects if still(o.name)}
for o in s.objects: o.rotation_mode = 'QUATERNION'; o.matrix_parent_inverse.identity(); o.matrix_world = now[0]['m'][o.name]
turn = {}
for j, n in enumerate(now):
    for o in s.objects:
        if o.name not in fixed:
            o.location, q, o.scale = n['m'][o.name].decompose(); q.make_compatible(turn.get(o.name, q)); turn[o.name] = q
            o.rotation_quaternion = q
            for p in ('location', 'rotation_quaternion', 'scale'): o.keyframe_insert(p, frame=j)
        if o.name in NECK: o.data.energy = n['e'][o.name]; o.data.keyframe_insert('energy', frame=j)
    cd.dof.focus_distance = n['focus']; cd.dof.keyframe_insert('focus_distance', frame=j)
    cd.dof.aperture_fstop = n['stop']; cd.dof.keyframe_insert('aperture_fstop', frame=j)
    for t, d in dials.items(): d.default_value = n['sky'][t]; d.keyframe_insert('default_value', frame=j)

cd.sensor_height *= H / r.resolution_y
cd.shift_x = (W / 2 - r.resolution_x / 2 - LEFT) / H; cd.shift_y = (r.resolution_y / 2 - H / 2) / H
r.resolution_x, r.resolution_y, r.resolution_percentage = W, H, int(rest[0]) if rest else 100
r.film_transparent = True; r.use_compositing = False; r.use_sequencer = False
r.image_settings.file_format = 'PNG'; r.image_settings.color_mode = 'RGBA'; r.image_settings.color_depth = '16'
gpu = bpy.context.preferences.addons['cycles'].preferences; gpu.compute_device_type = 'METAL'; gpu.refresh_devices()

chain = [o for o in s.objects if o.type == 'MESH' and o.name.startswith(('Eslabon_', 'Asa', 'Argolla'))]
os.makedirs(out, exist_ok=True)
for j in range(int(a), int(b) + 1):
    m = now[j]['m']; x0, x1, y0, y1 = box(m[cam.name], [m[o.name] @ v.co for o in petals for v in o.data.vertices])
    u0, u1, v0, v1 = box(m[cam.name], [m[o.name] @ v.co for o in chain if abs(m[o.name].translation.x) < 50 for v in o.data.vertices])
    cx, cy = LEFT + 540, 960
    print('HALO', j, *(f'{v:.2f}' for v in (cx + x0, cx + x1, cy + y0, cy + y1, cx + u0, cx + u1, cy + v0, cy + v1, *m[cam.name].translation)), flush=True)
    p = os.path.join(out, f'{j:04d}.png')
    if os.path.exists(p): continue
    s.frame_set(j); r.filepath = p; bpy.ops.render.render(write_still=True)
