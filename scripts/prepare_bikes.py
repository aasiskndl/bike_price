"""Prepare transparent right-facing side-profile motorcycle WebP assets for Apex Specs."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

import numpy as np
from PIL import Image, ImageFilter, ImageOps
from rembg import new_session, remove
from scipy.ndimage import distance_transform_edt

MIN_SOURCE_WIDTH = 1200
THUMB_WIDTH = 320

EXPECTED_BIKES: list[tuple[str, str]] = [
    ("ducati-panigale-v4-r", "Ducati Panigale V4 R"),
    ("kawasaki-ninja-h2r", "Kawasaki Ninja H2R ABS"),
    ("bmw-m-1000-rr", "BMW M 1000 RR"),
    ("aprilia-rsv4-factory-1100", "Aprilia RSV4 Factory 1100"),
    ("yamaha-yzf-r1m", "Yamaha YZF-R1M"),
    ("honda-cbr1000rr-r-fireblade-sp", "Honda CBR1000RR-R Fireblade SP"),
]

RAW_EXTENSIONS = (".png", ".webp", ".jpg", ".jpeg")
MIN_SIDE_ASPECT_RATIO = 1.35
DEFAULT_REAR_RATIO = 0.158
DEFAULT_FRONT_RATIO = 0.843


def load_catalog_bikes(raw_dir: Path) -> list[tuple[str, str]]:
    manifest_path = Path("data/manifest.json")
    if manifest_path.is_file():
        try:
            manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
            items: list[tuple[str, str]] = []
            seen: set[str] = set()
            for cat in manifest.get("categories", []):
                cat_file = Path(cat.get("file", ""))
                if not cat_file.is_file():
                    continue
                rows = json.loads(cat_file.read_text(encoding="utf-8"))
                for b in rows:
                    slug = b.get("slug") or b.get("id")
                    name = b.get("fullName") or f"{b.get('brand', '')} {b.get('model', '')}".strip()
                    if slug and slug not in seen:
                        seen.add(slug)
                        items.append((slug, name))
                    for cw in b.get("colorways", []):
                        cw_slug = f"{slug}-{cw['id']}"
                        if find_raw_image(raw_dir, cw_slug) is not None and cw_slug not in seen:
                            seen.add(cw_slug)
                            items.append((cw_slug, f"{name} ({cw.get('name', cw['id'])})"))
            if items:
                return items
        except (OSError, json.JSONDecodeError) as exc:
            print(f"[warn] Could not read data/manifest.json ({exc}); falling back to EXPECTED_BIKES.", file=sys.stderr)
    return list(EXPECTED_BIKES)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(
        description="Remove backgrounds, normalize orientation, lock ground line, and export WebP bike cutouts."
    )
    parser.add_argument("--raw-dir", type=Path, default=Path("raw_bikes"), help="Directory containing raw bike images.")
    parser.add_argument("--out-dir", type=Path, default=Path("assets/bikes"), help="Output directory for WebP assets.")
    parser.add_argument(
        "--model",
        default="isnet-general-use",
        help="rembg model name (default: isnet-general-use; falls back to u2net if initialization fails).",
    )
    parser.add_argument(
        "--flip",
        action="append",
        default=[],
        metavar="SLUG",
        help="Slug to flip horizontally so it faces right (repeatable).",
    )
    parser.add_argument(
        "--png",
        action="store_true",
        help="Also save a PNG backup alongside each exported WebP.",
    )
    parser.add_argument(
        "--only",
        action="append",
        default=[],
        metavar="SLUG",
        help="Process only the specified slug(s) and preserve existing entries in tyre-metrics.json.",
    )
    parser.add_argument(
        "--max-width",
        type=int,
        default=2048,
        help="Maximum exported image width in pixels (default: 2048).",
    )
    parser.add_argument(
        "--force-rembg",
        action="store_true",
        help="Run rembg even if the raw source already contains an alpha channel.",
    )
    return parser.parse_args()


def load_manifest(raw_dir: Path) -> dict[str, dict[str, Any]]:
    manifest_path = raw_dir / "manifest.json"
    if not manifest_path.is_file():
        return {}
    try:
        data = json.loads(manifest_path.read_text(encoding="utf-8"))
        return data if isinstance(data, dict) else {}
    except (OSError, json.JSONDecodeError) as exc:
        print(f"[warn] Could not parse {manifest_path}: {exc}", file=sys.stderr)
        return {}


def find_raw_image(raw_dir: Path, slug: str) -> Path | None:
    if not raw_dir.is_dir():
        return None
    by_name = {p.name.lower(): p for p in raw_dir.iterdir() if p.is_file()}
    for ext in RAW_EXTENSIONS:
        match = by_name.get(f"{slug.lower()}{ext}")
        if match is not None:
            return match
    return None


def init_rembg_session(model_name: str):
    try:
        return new_session(model_name), model_name
    except Exception as exc:
        if model_name != "u2net":
            print(f"[warn] Failed to initialize model '{model_name}' ({exc}); falling back to 'u2net'.", file=sys.stderr)
            return new_session("u2net"), "u2net"
        raise


def remove_background_clean(img: Image.Image, session: Any, slug: str) -> Image.Image:
    try:
        cutout = remove(
            img,
            session=session,
            alpha_matting=True,
            alpha_matting_foreground_threshold=240,
            alpha_matting_background_threshold=15,
            alpha_matting_erode_size=6,
        )
    except (ValueError, RuntimeError) as exc:
        print(
            f"[warn] {slug}: alpha_matting=True failed ({exc}); retrying with alpha_matting=False.",
            file=sys.stderr,
        )
        cutout = remove(img, session=session, alpha_matting=False)
    return cutout.convert("RGBA")


def cleanup_alpha_haze(arr: np.ndarray, min_alpha: int = 20) -> np.ndarray:
    """Zero faint alpha haze and rescale remaining alpha to strip edge halos."""
    out = arr.copy()
    alpha = out[:, :, 3]
    transparent_mask = alpha < min_alpha
    out[transparent_mask] = 0

    keep_mask = ~transparent_mask
    if np.any(keep_mask):
        scaled = np.round((alpha[keep_mask].astype(np.float32) - float(min_alpha)) * 255.0 / float(244 - min_alpha))
        out[keep_mask, 3] = np.clip(scaled, 0, 255).astype(np.uint8)
    return out


def strip_bottom_shadow(arr: np.ndarray, bottom_frac: float = 0.08, min_tyre_alpha: int = 215) -> np.ndarray:
    """Erase semi-transparent baked studio floor shadows in the lowest 8% of the bike."""
    out = arr.copy()
    ys, _ = np.where(out[:, :, 3] >= 20)
    if ys.size == 0:
        return out
    min_y, max_y = int(ys.min()), int(ys.max())
    cut_y = min_y + int((max_y - min_y + 1) * (1.0 - bottom_frac))
    sub = out[cut_y : max_y + 1]
    shadow_mask = sub[:, :, 3] < min_tyre_alpha
    sub[shadow_mask] = 0
    return out


def decontaminate_edges(arr: np.ndarray) -> np.ndarray:
    """Pull RGB on semi-transparent fringe pixels from nearest opaque interior pixels."""
    out = arr.copy()
    alpha = out[:, :, 3]
    opaque_mask = alpha >= 240
    fringe_mask = (alpha > 0) & (~opaque_mask)
    if np.any(opaque_mask) and np.any(fringe_mask):
        _, indices = distance_transform_edt(~opaque_mask, return_indices=True)
        nearest_y = indices[0][fringe_mask]
        nearest_x = indices[1][fringe_mask]
        out[fringe_mask, :3] = out[nearest_y, nearest_x, :3]
    return out


def sharpen_rgb_only(img: Image.Image) -> Image.Image:
    """Apply subtle unsharp mask strictly to RGB channels so alpha stays halo-free."""
    rgb = img.convert("RGB").filter(ImageFilter.UnsharpMask(radius=0.8, percent=70, threshold=3))
    r, g, b = rgb.split()
    _, _, _, a = img.split()
    return Image.merge("RGBA", (r, g, b, a))


def save_thumbnail(img: Image.Image, thumbs_dir: Path, slug: str) -> None:
    """Export lightweight 320px-wide transparent WebP thumbnail for the Garage Drawer."""
    thumbs_dir.mkdir(parents=True, exist_ok=True)
    w, h = img.size
    thumb_w = min(THUMB_WIDTH, w)
    thumb_h = max(1, int(round(h * (thumb_w / float(w)))))
    thumb = img.resize((thumb_w, thumb_h), Image.Resampling.LANCZOS) if w > thumb_w else img
    thumb.save(thumbs_dir / f"{slug}.webp", format="WEBP", quality=88, method=6)


def trim_to_alpha_bbox(arr: np.ndarray, threshold: int = 16) -> np.ndarray | None:
    """Crop tightly around pixels with alpha >= threshold so tyres lock to y = height - 1."""
    mask = arr[:, :, 3] >= threshold
    ys, xs = np.where(mask)
    if ys.size == 0 or xs.size == 0:
        return None
    min_y, max_y = int(ys.min()), int(ys.max())
    min_x, max_x = int(xs.min()), int(xs.max())
    return arr[min_y : max_y + 1, min_x : max_x + 1]


def calibrate_tyre_ratios(arr: np.ndarray, slug: str) -> tuple[float, float]:
    """Compute normalized rear & front tyre contact-patch centroids from the bottom rows."""
    h, w, _ = arr.shape
    alpha = arr[:, :, 3]
    mid_x = w // 2
    denom = float(max(1, w - 1))

    for pct in (0.03, 0.05, 0.08):
        band_h = max(1, int(round(h * pct)))
        band = alpha[h - band_h : h, :]
        left_weights = np.where(band[:, :mid_x] >= 16, band[:, :mid_x].astype(np.float64), 0.0)
        right_weights = np.where(band[:, mid_x:] >= 16, band[:, mid_x:].astype(np.float64), 0.0)

        left_sum = float(left_weights.sum())
        right_sum = float(right_weights.sum())
        if left_sum > 0.0 and right_sum > 0.0:
            if pct > 0.03:
                print(f"[warn] {slug}: widened tyre contact band to {int(pct * 100)}% to locate both patches.")
            xs_left = np.arange(0, mid_x, dtype=np.float64)[None, :]
            xs_right = np.arange(mid_x, w, dtype=np.float64)[None, :]
            rear_x = float((left_weights * xs_left).sum() / left_sum)
            front_x = float((right_weights * xs_right).sum() / right_sum)
            return round(rear_x / denom, 4), round(front_x / denom, 4)

    print(
        f"[warn] {slug}: could not detect both tyre contact patches; using fallback ratios.",
        file=sys.stderr,
    )
    return DEFAULT_REAR_RATIO, DEFAULT_FRONT_RATIO


def process_bike(
    slug: str,
    raw_path: Path,
    out_dir: Path,
    session: Any,
    model_name: str,
    flip_horizontal: bool,
    source_url: str | None,
    skip_rembg: bool,
    force_rembg: bool,
    max_width: int,
    save_png: bool,
) -> tuple[bool, dict[str, Any] | None, str]:
    with Image.open(raw_path) as opened:
        img = ImageOps.exif_transpose(opened).convert("RGBA")

    raw_w, raw_h = img.size
    low_res = raw_w < MIN_SOURCE_WIDTH
    if low_res:
        print(
            f"[LOW_RES] {slug}: raw source {raw_path.name} is {raw_w}x{raw_h} (< {MIN_SOURCE_WIDTH}px wide; never upscaling)",
            file=sys.stderr,
        )

    raw_alpha = np.array(img, dtype=np.uint8)[:, :, 3]
    pct_transparent = float(np.mean(raw_alpha < 16))
    is_pretransparent = pct_transparent >= 0.15

    if not skip_rembg and (force_rembg or not is_pretransparent):
        img = remove_background_clean(img, session, slug)

    arr = cleanup_alpha_haze(np.array(img, dtype=np.uint8), min_alpha=24 if is_pretransparent else 20)
    if is_pretransparent and not force_rembg and not skip_rembg:
        arr = strip_bottom_shadow(arr)
    arr = decontaminate_edges(arr)
    if flip_horizontal:
        arr = np.fliplr(arr)

    trimmed = trim_to_alpha_bbox(arr, threshold=20)
    if trimmed is None:
        return False, None, "Cutout was completely transparent after background removal"

    h, w, _ = trimmed.shape
    aspect_ratio = w / float(h)
    if aspect_ratio < MIN_SIDE_ASPECT_RATIO:
        return (
            False,
            None,
            f"Aspect ratio {aspect_ratio:.2f} < {MIN_SIDE_ASPECT_RATIO:.2f} (likely 3/4 or front angle, not 90° side profile)",
        )

    out_img = Image.fromarray(trimmed, mode="RGBA")
    if w > max_width:
        new_h = max(1, int(round(h * (max_width / float(w)))))
        out_img = out_img.resize((max_width, new_h), Image.Resampling.LANCZOS)
        post_arr = np.array(out_img, dtype=np.uint8)
        ringing_mask = post_arr[:, :, 3] < 16
        post_arr[ringing_mask] = 0
        retrimmed = trim_to_alpha_bbox(post_arr, threshold=20)
        if retrimmed is None:
            return False, None, "Cutout became empty after Lanczos resize"
        out_img = sharpen_rgb_only(Image.fromarray(retrimmed, mode="RGBA"))
        final_arr = np.array(out_img, dtype=np.uint8)
    else:
        final_arr = trimmed

    final_h, final_w, _ = final_arr.shape
    final_aspect = round(final_w / float(final_h), 4)
    rear_ratio, front_ratio = calibrate_tyre_ratios(final_arr, slug)

    out_dir.mkdir(parents=True, exist_ok=True)
    webp_path = out_dir / f"{slug}.webp"
    out_img.save(webp_path, format="WEBP", quality=92, method=6)
    save_thumbnail(out_img, out_dir / "thumbs", slug)
    if save_png:
        out_img.save(out_dir / f"{slug}.png", format="PNG", optimize=True)

    metrics = {
        "width": int(final_w),
        "height": int(final_h),
        "rawWidth": int(raw_w),
        "rawHeight": int(raw_h),
        "lowRes": bool(low_res),
        "aspectRatio": final_aspect,
        "fileSizeBytes": int(webp_path.stat().st_size),
        "rearTyreXRatio": rear_ratio,
        "frontTyreXRatio": front_ratio,
        "flipped": bool(flip_horizontal),
        "preTransparent": bool(is_pretransparent and not force_rembg and not skip_rembg),
        "sourceUrl": source_url,
    }
    return True, metrics, f"Saved {webp_path}"


def format_size(num_bytes: int) -> str:
    if num_bytes < 1024:
        return f"{num_bytes} B"
    if num_bytes < 1024 * 1024:
        return f"{num_bytes / 1024:.1f} KB"
    return f"{num_bytes / (1024 * 1024):.2f} MB"


def print_summary(rows: list[dict[str, str]]) -> None:
    headers = ["Model", "Status", "Dimensions", "File Size", "Tyre Ratios (Rear / Front)", "Raw / Note"]
    widths = [len(h) for h in headers]
    keys = ["model", "status", "dims", "size", "ratios", "note"]
    for row in rows:
        for idx, key in enumerate(keys):
            widths[idx] = max(widths[idx], len(row[key]))

    sep = " | "
    print("\n" + sep.join(h.ljust(widths[i]) for i, h in enumerate(headers)))
    print("-+-".join("-" * w for w in widths))
    for row in rows:
        print(sep.join(row[key].ljust(widths[i]) for i, key in enumerate(keys)))


def main() -> int:
    args = parse_args()
    raw_dir: Path = args.raw_dir
    out_dir: Path = args.out_dir
    manifest = load_manifest(raw_dir)
    cli_flips = {s.strip().lower() for s in args.flip if s.strip()}
    only_slugs = {s.strip().lower() for s in args.only if s.strip()}

    catalog_bikes = load_catalog_bikes(raw_dir)
    valid_slugs = {slug for slug, _ in catalog_bikes}
    unknown_only = only_slugs - valid_slugs
    if unknown_only:
        print(f"[error] Unknown --only slug(s): {', '.join(sorted(unknown_only))}", file=sys.stderr)
        return 2

    metrics_path = out_dir / "tyre-metrics.json"
    existing_metrics: dict[str, Any] = {}
    if only_slugs and metrics_path.is_file():
        try:
            loaded = json.loads(metrics_path.read_text(encoding="utf-8"))
            if isinstance(loaded, dict):
                existing_metrics = loaded
        except (OSError, json.JSONDecodeError):
            existing_metrics = {}

    session = None
    active_model = args.model
    new_metrics: dict[str, Any] = dict(existing_metrics) if only_slugs else {}
    summary_rows: list[dict[str, str]] = []

    for slug, display_name in catalog_bikes:
        if only_slugs and slug not in only_slugs:
            prev = existing_metrics.get(slug)
            if isinstance(prev, dict):
                summary_rows.append(
                    {
                        "model": display_name,
                        "status": "READY (kept)",
                        "dims": f"{prev['width']}x{prev['height']}",
                        "size": format_size(int(prev["fileSizeBytes"])),
                        "ratios": f"{prev['rearTyreXRatio']:.4f} / {prev['frontTyreXRatio']:.4f}",
                        "note": "Skipped via --only",
                    }
                )
            else:
                summary_rows.append(
                    {
                        "model": display_name,
                        "status": "NEEDS MANUAL PHOTO",
                        "dims": "-",
                        "size": "-",
                        "ratios": "-",
                        "note": f"{raw_dir / slug}.<png|jpg|webp>",
                    }
                )
            continue

        raw_path = find_raw_image(raw_dir, slug)
        entry = manifest.get(slug, {}) if isinstance(manifest.get(slug), dict) else {}
        flip_horizontal = bool(entry.get("flipHorizontal", False)) or (slug in cli_flips)
        source_url = entry.get("sourceUrl") if isinstance(entry.get("sourceUrl"), str) else None
        skip_rembg = bool(entry.get("skipRembg", False))

        if raw_path is None:
            new_metrics.pop(slug, None)
            summary_rows.append(
                {
                    "model": display_name,
                    "status": "NEEDS MANUAL PHOTO",
                    "dims": "-",
                    "size": "-",
                    "ratios": "-",
                    "note": f"Drop at {raw_dir / slug}.<png|jpg|webp>",
                }
            )
            continue

        needs_rembg = False
        if not skip_rembg:
            if args.force_rembg:
                needs_rembg = True
            else:
                with Image.open(raw_path) as probe:
                    pa = np.array(probe.convert("RGBA"), dtype=np.uint8)[:, :, 3]
                    needs_rembg = float(np.mean(pa < 16)) < 0.15
        if needs_rembg and session is None:
            session, active_model = init_rembg_session(args.model)
            print(f"[info] Initialized rembg session with model '{active_model}'.")

        try:
            ok, metrics, message = process_bike(
                slug=slug,
                raw_path=raw_path,
                out_dir=out_dir,
                session=session,
                model_name=args.model,
                flip_horizontal=flip_horizontal,
                source_url=source_url,
                skip_rembg=skip_rembg,
                force_rembg=args.force_rembg,
                max_width=args.max_width,
                save_png=args.png,
            )
        except Exception as exc:
            ok, metrics, message = False, None, f"Processing error: {exc}"

        if ok and metrics is not None:
            new_metrics[slug] = metrics
            note_parts = [f"from {raw_path.name}"]
            if flip_horizontal:
                note_parts.append("flipped")
            if metrics.get("preTransparent"):
                note_parts.append("alpha-kept")
            if metrics.get("lowRes"):
                note_parts.append("LOW_RES")
            summary_rows.append(
                {
                    "model": display_name,
                    "status": "READY",
                    "dims": f"{metrics['width']}x{metrics['height']}",
                    "size": format_size(metrics["fileSizeBytes"]),
                    "ratios": f"{metrics['rearTyreXRatio']:.4f} / {metrics['frontTyreXRatio']:.4f}",
                    "note": ", ".join(note_parts),
                }
            )
        else:
            new_metrics.pop(slug, None)
            stale_webp = out_dir / f"{slug}.webp"
            if stale_webp.exists():
                stale_webp.unlink()
            print(f"[warn] {slug}: rejected ({message})", file=sys.stderr)
            summary_rows.append(
                {
                    "model": display_name,
                    "status": "NEEDS MANUAL PHOTO",
                    "dims": "-",
                    "size": "-",
                    "ratios": "-",
                    "note": f"Rejected: {message}",
                }
            )

    out_dir.mkdir(parents=True, exist_ok=True)
    metrics_path.write_text(json.dumps(new_metrics, indent=2) + "\n", encoding="utf-8")
    print_summary(summary_rows)
    print(f"\n[info] Wrote metrics manifest to {metrics_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
