#!/bin/bash
# Renders all site figures with ManimGL and copies the PNGs to ../assets/figures/.
# Assumptions:
#   * a venv with ManimGL's requirements exists at $MANIM_VENV (default below),
#     created with:  python3.12 -m venv "$MANIM_VENV" && "$MANIM_VENV/bin/pip" install -r "$MANIM_DIR/requirements.txt"
#   * the ManimGL checkout is at $MANIM_DIR (used via PYTHONPATH, not pip-installed)
#   * LaTeX (latex, dvisvgm) is in /Library/TeX/texbin; ffmpeg is NOT needed (stills only)
set -euo pipefail
MANIM_VENV="${MANIM_VENV:-/private/tmp/claude-502/s/074617662579/scratchpad/manimenv}"
MANIM_DIR="${MANIM_DIR:-/Users/aevdaev/Desktop/technion/manim}"
HERE="$(cd "$(dirname "$0")" && pwd)"
OUT="$HERE/../assets/figures"
TMP="$(mktemp -d)"
mkdir -p "$OUT"
export PATH="$PATH:/Library/TeX/texbin"
export PYTHONPATH="$MANIM_DIR"
export PYTHONDONTWRITEBYTECODE=1  # keep the manim checkout clean (no __pycache__)

# scene class : output file name
render() {
  # -w with -s writes only the last frame as a PNG (no window, no ffmpeg)
  (cd "$HERE" && "$MANIM_VENV/bin/python" -m manimlib scenes.py "$1" -w -s --hd \
      --video_dir "$TMP" --file_name "$2" >/dev/null)
  cp "$TMP/$2.png" "$OUT/$2.png"
  echo "wrote $OUT/$2.png"
}
render ClassesFig     fig-complexity-classes
render RunningTimeFig fig-running-time
render AmpCurvesFig   fig-amp-curves
render AmpCasesFig    fig-amp-cases
render LvMcFig        fig-lv-mc
rm -rf "$TMP"
