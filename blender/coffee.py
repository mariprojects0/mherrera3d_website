"""M's Coffee tins on a transparent background, straight from the film's own shots.
blender -b OWL_film_60fps.blend -P coffee.py -- <out folder> <from> <to> <step> [scale %] [cpu threads]
The backdrop still lights the tins, the camera just does not see it. The .blend is never saved."""
import bpy, sys, os
out, a, b, step, *rest = sys.argv[sys.argv.index('--') + 1:]
s = bpy.context.scene
s.render.film_transparent = True
s.render.use_compositing = False
s.render.resolution_percentage = int(rest[0]) if rest else 100
s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'
s.render.use_motion_blur = False
s.cycles.samples = 48; s.cycles.use_denoising = True
s.render.use_persistent_data = True
if len(rest) > 1:
    s.cycles.device = 'CPU'; s.render.threads_mode = 'FIXED'; s.render.threads = int(rest[1])
for o in s.objects:
    if 'Backdrop' in o.name: o.visible_camera = False
for f in range(int(a), int(b) + 1, int(step)):
    p = os.path.join(out, f'{f:04d}.png')
    if os.path.exists(p): continue
    s.frame_set(f); s.render.filepath = p; bpy.ops.render.render(write_still=True)
