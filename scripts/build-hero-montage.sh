#!/usr/bin/env bash
# One-time build script for the Hero background montage. Re-run this
# whenever the curated clip list below changes — it is not part of the
# Next.js build and has no runtime dependency on the app. Works with
# any number of clips (>= 2); update `CLIPS` and re-run.
#
# Produces:
#   public/videos/hero-montage.mp4
#   public/images/hero/hero-montage-poster.jpg
#
# Requires `yt-dlp` and `ffmpeg` (>= a build with the `xfade` filter;
# see the fallback note below if your ffmpeg predates it) on PATH.
set -euo pipefail

WORKDIR="$(mktemp -d)"
trap 'rm -rf "$WORKDIR"' EXIT

REPO_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
OUT_VIDEO="$REPO_ROOT/public/videos/hero-montage.mp4"
OUT_POSTER="$REPO_ROOT/public/images/hero/hero-montage-poster.jpg"

CLIP_SECONDS=5
CROSSFADE_SECONDS=1

# label | youtube id | start timestamp | window seconds (downloaded, then
# trimmed to the center 5s so a slightly-off timestamp still lands on
# usable footage). Order matters — it's the order clips appear in the
# montage, and must match `HERO_MONTAGE_CLIPS` in
# `src/data/social-media.ts` so the Hero's "now showing" pill and the
# Admin Portal stay in sync with what's actually in the video.
CLIPS=(
  # Centered 3s earlier than the other entries' convention — there's a
  # camera cut (wide shot -> close-up) right around 00:20:00 in this
  # video, so centering here keeps the whole 5s clip in the stable wide
  # shot instead of straddling the cut.
  "teaching-aware|sMHfoeT0RsA|00:19:56|15"
  "teaching-dc|63DAMeDcgtc|00:19:57|15"
  "worship|5wNOAS6kUQ8|00:15:00|15"
  "prayer|2jnqsYe7vG8|00:12:00|15"
  "worship-intercession|tSYzIzGRvLk|00:20:00|15"
)
CLIP_COUNT=${#CLIPS[@]}

to_seconds() {
  local IFS=:; local parts=($1); local s=0
  for p in "${parts[@]}"; do s=$((s * 60 + 10#$p)); done
  echo "$s"
}

i=0
NORMALIZED=()
for entry in "${CLIPS[@]}"; do
  IFS='|' read -r label id start window <<<"$entry"
  i=$((i + 1))
  center=$(to_seconds "$start")
  half=$((window / 2))
  from=$((center - half))
  to=$((center + half))
  raw="$WORKDIR/raw_${i}.mp4"

  echo "==> Downloading $label ($id @ $start)"
  yt-dlp -f 136 \
    --download-sections "*$(printf '%02d:%02d:%02d' $((from/3600)) $(((from%3600)/60)) $((from%60)))-$(printf '%02d:%02d:%02d' $((to/3600)) $(((to%3600)/60)) $((to%60)))" \
    -o "$raw" "https://www.youtube.com/watch?v=$id"

  norm="$WORKDIR/norm_${i}.mp4"
  # Center 5s of the downloaded window, normalized to 1280x720/24fps,
  # muted, with a gentle warm grade so all sources read as one reel.
  ffmpeg -y -i "$raw" -ss "$(bc <<<"$window/2 - $CLIP_SECONDS/2")" -t "$CLIP_SECONDS" \
    -vf "scale=1280:720,fps=24,format=yuv420p,eq=saturation=1.08:contrast=1.04,colorbalance=rm=0.03:gm=0.0:bm=-0.04" \
    -an -c:v libx264 -preset slow -crf 18 "$norm"
  NORMALIZED+=("$norm")
  rm -f "$raw"
done

echo "==> Stitching ${CLIP_COUNT} clips with ${CROSSFADE_SECONDS}s crossfades"

INPUT_ARGS=()
for n in "${NORMALIZED[@]}"; do INPUT_ARGS+=(-i "$n"); done

D=$CLIP_SECONDS
X=$CROSSFADE_SECONDS
LAST=$((CLIP_COUNT - 1))

# Prefer `xfade` when available; it collapses this whole step to one
# filter chain. The repo's committed hero-montage.mp4 was instead built
# with the manual fade+overlay technique below because the ffmpeg
# available at build time predated the `xfade` filter — keep both paths
# so this script works either way, for any clip count.
if ffmpeg -filters 2>/dev/null | grep -q xfade; then
  CHAIN=""
  prev="[0:v]"
  for ((k = 1; k <= LAST; k++)); do
    offset=$((k * (D - X)))
    out="[v$(printf '%02d' "$k")]"
    [[ $k -eq $LAST ]] && out="[vout]"
    CHAIN+="${prev}[${k}:v]xfade=transition=fade:duration=${X}:offset=${offset}${out}; "
    prev="$out"
  done
  ffmpeg -y "${INPUT_ARGS[@]}" \
    -filter_complex "${CHAIN%; }" \
    -map "[vout]" -c:v libx264 -preset slow -crf 26 -movflags +faststart -pix_fmt yuv420p \
    "$OUT_VIDEO"
else
  FILTER="$WORKDIR/filtergraph.txt"
  : >"$FILTER"
  for ((idx = 0; idx < CLIP_COUNT; idx++)); do
    n=$((idx + 1))
    if [[ $idx -eq 0 ]]; then
      echo "[${idx}:v]trim=0:$((D - X)),setpts=PTS-STARTPTS[s${n}];" >>"$FILTER"
    elif [[ $idx -eq $LAST ]]; then
      echo "[${idx}:v]trim=${X}:${D},setpts=PTS-STARTPTS[s${n}];" >>"$FILTER"
    else
      echo "[${idx}:v]trim=${X}:$((D - X)),setpts=PTS-STARTPTS[s${n}];" >>"$FILTER"
    fi
    if [[ $idx -lt $LAST ]]; then
      echo "[${idx}:v]trim=$((D - X)):${D},setpts=PTS-STARTPTS,format=yuva420p,fade=t=out:st=0:d=${X}:alpha=1[fo${n}];" >>"$FILTER"
    fi
    if [[ $idx -gt 0 ]]; then
      echo "[${idx}:v]trim=0:${X},setpts=PTS-STARTPTS,format=yuva420p,fade=t=in:st=0:d=${X}:alpha=1[fi${n}];" >>"$FILTER"
    fi
  done
  CONCAT_INPUTS="[s1]"
  for ((k = 1; k <= LAST; k++)); do
    next=$((k + 1))
    echo "[fo${k}][fi${next}]overlay=format=yuv420[t${k}];" >>"$FILTER"
    CONCAT_INPUTS+="[t${k}][s${next}]"
  done
  SEGMENT_COUNT=$((2 * CLIP_COUNT - 1))
  echo "${CONCAT_INPUTS}concat=n=${SEGMENT_COUNT}:v=1:a=0[vout]" >>"$FILTER"

  ffmpeg -y "${INPUT_ARGS[@]}" \
    -filter_complex_script "$FILTER" \
    -map "[vout]" -c:v libx264 -preset slow -crf 26 -movflags +faststart -pix_fmt yuv420p \
    "$OUT_VIDEO"
fi

echo "==> Extracting poster frame"
ffmpeg -y -i "${NORMALIZED[0]}" -vframes 1 -q:v 3 "$OUT_POSTER"

echo "==> Done: $OUT_VIDEO ($(du -h "$OUT_VIDEO" | cut -f1))"
