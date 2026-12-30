"""Turns numbered pictures into an H264 film, with the encoder inside Blender. scripts/make-films.mjs calls it.
Blender -b --factory-startup -P film.py -- (folder with 0000.png, 0001.png...) (out.mp4) (pictures per second) (PERC_LOSSLESS or HIGH)
Only the first and the last picture stand alone, and none depends on a later one, so they come out at once. Colors come out as they go in."""
import bpy, os, sys

folder, out, fps, quality = sys.argv[sys.argv.index('--') + 1:][:4]
folder, out = os.path.abspath(folder), os.path.abspath(out)
files = sorted(f for f in os.listdir(folder) if f.endswith('.png'))
s = bpy.context.scene
w, h = bpy.data.images.load(os.path.join(folder, files[0])).size

s.display_settings.display_device = 'sRGB'
v = s.view_settings
v.view_transform = 'Standard'; v.look = 'None'; v.exposure = 0; v.gamma = 1; v.use_curve_mapping = False
s.sequencer_colorspace_settings.name = 'sRGB'

strips = s.sequence_editor_create()
strips = strips.strips if hasattr(strips, 'strips') else strips.sequences
strip = strips.new_image('film', os.path.join(folder, files[0]), 1, 1, fit_method='ORIGINAL')
for f in files[1:]: strip.elements.append(f)
strip.frame_final_duration = len(files)
strip.colorspace_settings.name = 'sRGB'
strip.transform.filter = 'NEAREST'

r = s.render
r.use_sequencer = True; r.use_compositing = False; r.dither_intensity = 0
r.resolution_x, r.resolution_y, r.resolution_percentage = w, h, 100
r.fps, r.fps_base = int(fps), 1
s.frame_start, s.frame_end, s.frame_step = 1, len(files), 1
r.image_settings.media_type = 'VIDEO'; r.image_settings.file_format = 'FFMPEG'; r.image_settings.color_mode = 'RGB'
m = r.ffmpeg
m.format = 'MPEG4'; m.codec = 'H264'; m.audio_codec = 'NONE'
m.constant_rate_factor = quality; m.ffmpeg_preset = 'BEST'
m.gopsize = len(files) - 1; m.use_max_b_frames = True; m.max_b_frames = 0
r.use_file_extension = False; r.filepath = out
bpy.ops.render.render(animation=True)
if not os.path.exists(out) or not os.path.getsize(out): sys.exit('film.py: no film came out')
