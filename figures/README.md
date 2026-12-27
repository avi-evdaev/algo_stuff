# Figures (ManimGL)

The PNGs in `../assets/figures/` are rendered from `scenes.py` with ManimGL
(3Blue1Brown's manim, checkout at `/Users/aevdaev/Desktop/technion/manim`).

1. Create a venv (Python 3.10+; 3.12 used) and install ManimGL's requirements:
   `python3.12 -m venv ~/manimenv && ~/manimenv/bin/pip install -r /Users/aevdaev/Desktop/technion/manim/requirements.txt`
2. LaTeX must be installed (`/Library/TeX/texbin`). ffmpeg is not needed (stills only).
3. Run `MANIM_VENV=~/manimenv ./render.sh` from this folder (defaults are at the top of the script).
4. One scene per figure in `scenes.py`; the classes figure reads `../data/problems/*.js`.
5. Render a single scene: `PYTHONPATH=<manim checkout> python -m manimlib scenes.py ClassesFig -w -s --hd -c "#FFFFFF"`.
   `-w -s` saves the last frame as a PNG without opening a window (`-s` alone opens a window and hangs).
