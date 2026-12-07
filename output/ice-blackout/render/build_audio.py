#!/usr/bin/env python3
"""Build the soundtrack and mux it with the silent render.

Ambience (wind + low drone) is synthesized with ffmpeg. If all 14 voice files
audio/s01.mp3 .. audio/s14.mp3 exist, they are placed at the scene offsets from
offsets.json, the ambience is ducked under the voice, and final.mp4 is written.
Otherwise preview_no_voice.mp4 is written with ambience only.
"""
import json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
off = json.load(open(os.path.join(HERE, 'offsets.json')))
TOTAL = off['total']
video = os.path.join(ROOT, 'video_silent.mp4')
amb = os.path.join(HERE, 'ambience.wav')

def run(args):
    print(' '.join(args[:6]), '...')
    subprocess.run(args, check=True)

# 1) ambience bed
run(['ffmpeg', '-loglevel', 'error', '-y',
     '-f', 'lavfi', '-i', f'anoisesrc=color=brown:amplitude=0.6:duration={TOTAL}:seed=7',
     '-f', 'lavfi', '-i', f'sine=frequency=55:duration={TOTAL}',
     '-f', 'lavfi', '-i', f'sine=frequency=82.4:duration={TOTAL}',
     '-f', 'lavfi', '-i', f'sine=frequency=110:duration={TOTAL}',
     '-filter_complex',
     '[0]lowpass=f=420,highpass=f=60,volume=0.55,tremolo=f=0.13:d=0.55[wind];'
     '[1]volume=0.10,tremolo=f=0.07:d=0.4[a];[2]volume=0.06,tremolo=f=0.11:d=0.5[b];[3]volume=0.035,tremolo=f=0.05:d=0.6[c];'
     f'[wind][a][b][c]amix=inputs=4:normalize=0,afade=t=in:d=2,afade=t=out:st={TOTAL - 3}:d=3,aformat=channel_layouts=stereo[out]',
     '-map', '[out]', '-ar', '48000', amb])

voices = [os.path.join(ROOT, 'audio', f"{s['id']}.mp3") for s in off['scenes']]
have = [os.path.exists(v) for v in voices]
if all(have):
    inputs, chains = [], []
    for i, (v, s) in enumerate(zip(voices, off['scenes'])):
        inputs += ['-i', v]
        d = int(round(s['start'] * 1000))
        chains.append(f'[{i + 1}]aformat=channel_layouts=stereo,adelay={d}|{d}[v{i}]')
    n = len(voices)
    fc = ';'.join(chains) + ';' + ''.join(f'[v{i}]' for i in range(n)) + \
        f'amix=inputs={n}:normalize=0,apad=whole_dur={TOTAL},asplit=2[voice][sc];' \
        '[0]volume=1.0[bed];[bed][sc]sidechaincompress=threshold=0.02:ratio=6:attack=40:release=600[duck];' \
        '[voice][duck]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[out]'
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', amb] + inputs + ['-filter_complex', fc, '-map', '[out]', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', os.path.join(HERE, 'mix.m4a')])
    target = os.path.join(ROOT, 'final.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', os.path.join(HERE, 'mix.m4a'), '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'copy', '-shortest', '-movflags', '+faststart', target])
    print('wrote', target)
else:
    missing = [os.path.basename(v) for v, h in zip(voices, have) if not h]
    print('voice files missing:', ' '.join(missing))
    target = os.path.join(ROOT, 'preview_no_voice.mp4')
    run(['ffmpeg', '-loglevel', 'error', '-y', '-i', video, '-i', amb, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'volume=0.6', '-c:a', 'aac', '-b:a', '160k', '-shortest', '-movflags', '+faststart', target])
    print('wrote', target)
