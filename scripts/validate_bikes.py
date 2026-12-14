#!/usr/bin/env python3
"""Strict catalog validator for /data/*.json hypersport motorcycle entries."""

from __future__ import annotations

import argparse
import json
import re
import struct
import sys
from pathlib import Path
from typing import Any, List, Tuple

ROOT = Path(__file__).resolve().parent.parent
DATA_DIR = ROOT / "data"
ASSETS_DIR = ROOT / "assets" / "bikes"

REQUIRED_FIELDS = (
    "slug",
    "brand",
    "model",
    "heroWord",
    "modelYear",
    "category",
    "marketSpec",
    "priceDisplay",
    "priceSortUsd",
    "topSpeedKmh",
    "powerHp",
    "powerRpm",
    "torqueNm",
    "torqueRpm",
    "weightKg",
    "weightType",
    "seatHeightMm",
    "wheelbaseMm",
    "engineLayout",
    "cooling",
    "seatCapacity",
    "colorways",
    "hotspots",
)

ALLOWED_WEIGHT_TYPES = {"Curb", "Wet (no fuel)", "Dry"}
HERO_SLOTS = ("power", "torque", "weight", "engineLayout", "cooling", "sixth")
FORBIDDEN_TOKEN_RE = re.compile(r"\b(?:n/a|tbd|todo)\b", re.IGNORECASE)
HEX_COLOR_RE = re.compile(r"^#[0-9a-fA-F]{6}$")
URL_RE = re.compile(r"^https?://[^\s]+$")


def relative_luminance(hex_color: str) -> float:
    raw = hex_color.lstrip("#")
    channels = [int(raw[i : i + 2], 16) / 255.0 for i in (0, 2, 4)]
    linear = [
        c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
        for c in channels
    ]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def contrast_against_white(hex_color: str) -> float:
    return (1.0 + 0.05) / (relative_luminance(hex_color) + 0.05)


def validate_color(hex_color: Any, label: str, errors: List[str]) -> None:
    if not isinstance(hex_color, str) or not HEX_COLOR_RE.match(hex_color):
        errors.append(f"{label}: invalid 6-digit hex color {hex_color!r}")
        return
    if hex_color.lower() == "#000000":
        errors.append(f"{label}: pure #000000 is disallowed")
        return
    ratio = contrast_against_white(hex_color)
    if ratio < 4.5:
        errors.append(
            f"{label}: pageColor {hex_color} has WCAG contrast {ratio:.2f}:1 (< 4.5:1) against #FFFFFF"
        )


def parse_webp_dimensions(path: Path) -> Tuple[int, int]:
    with path.open("rb") as f:
        header = f.read(32)
    if len(header) < 30 or header[:4] != b"RIFF" or header[8:12] != b"WEBP":
        raise ValueError("not a valid RIFF/WEBP file")

    chunk = header[12:16]
    if chunk == b"VP8X":
        w = int.from_bytes(header[24:27], "little") + 1
        h = int.from_bytes(header[27:30], "little") + 1
        return w, h
    if chunk == b"VP8 ":
        if header[23:26] != b"\x9d\x01\x2a":
            raise ValueError("invalid VP8 keyframe signature")
        raw_w, raw_h = struct.unpack("<HH", header[26:30])
        return raw_w & 0x3FFF, raw_h & 0x3FFF
    if chunk == b"VP8L":
        if header[20] != 0x2F:
            raise ValueError("invalid VP8L lossless signature")
        bits = struct.unpack("<I", header[21:25])[0]
        w = (bits & 0x3FFF) + 1
        h = ((bits >> 14) & 0x3FFF) + 1
        return w, h
    raise ValueError(f"unsupported WebP chunk {chunk!r}")


def validate_bike(
    bike: dict[str, Any],
    source_file: str,
    seen_slugs: set[str],
    tyre_metrics: dict[str, Any],
    errors: List[str],
    pending_images: List[str],
    allow_pending_images: bool = False,
) -> None:
    slug = bike.get("slug") or "<unknown>"
    prefix = f"[{source_file} :: {slug}]"

    for field in REQUIRED_FIELDS:
        val = bike.get(field)
        if val is None or val == "" or (isinstance(val, list) and len(val) == 0):
            errors.append(f"{prefix} missing or empty required field '{field}'")

    if not isinstance(slug, str) or not re.match(r"^[a-z0-9]+(?:-[a-z0-9]+)*$", slug):
        errors.append(f"{prefix} invalid slug format '{slug}'")
    elif slug in seen_slugs:
        errors.append(f"{prefix} duplicate slug '{slug}'")
    else:
        seen_slugs.add(slug)

    wt = bike.get("weightType")
    if wt not in ALLOWED_WEIGHT_TYPES:
        errors.append(f"{prefix} weightType {wt!r} must be one of {sorted(ALLOWED_WEIGHT_TYPES)}")

    pd = bike.get("priceDisplay")
    if not isinstance(pd, str) or not re.match(r"^[\$€£]\d[\d,]*", pd):
        errors.append(f"{prefix} priceDisplay {pd!r} must begin with a currency symbol and digit (e.g. '$49,995')")

    for num_field in ("priceSortUsd", "topSpeedKmh", "powerHp", "powerRpm", "torqueNm", "torqueRpm", "weightKg", "seatHeightMm", "wheelbaseMm"):
        v = bike.get(num_field)
        if not isinstance(v, (int, float)) or v <= 0:
            errors.append(f"{prefix} '{num_field}' must be a positive number (got {v!r})")

    # Verification URLs
    ver = bike.get("verification")
    sources = ver.get("sources") if isinstance(ver, dict) else None
    if not isinstance(sources, list) or len(sources) == 0:
        errors.append(f"{prefix} verification.sources must be a non-empty array of URLs")
    else:
        for i, url in enumerate(sources):
            if not isinstance(url, str) or not URL_RE.match(url):
                errors.append(f"{prefix} verification.sources[{i}] invalid URL {url!r}")

    # Hero 6 slots check
    hm = bike.get("heroMetrics")
    if not isinstance(hm, dict):
        errors.append(f"{prefix} missing heroMetrics object")
    else:
        for slot in HERO_SLOTS:
            entry = hm.get(slot)
            if not isinstance(entry, dict):
                errors.append(f"{prefix} heroMetrics.{slot} must be an object")
                continue
            for key in ("label", "metric", "imperial"):
                text = entry.get(key)
                if not isinstance(text, str) or not text.strip():
                    errors.append(f"{prefix} heroMetrics.{slot}.{key} is empty")
                elif FORBIDDEN_TOKEN_RE.search(text):
                    errors.append(f"{prefix} heroMetrics.{slot}.{key} contains forbidden placeholder ({text!r})")
            if slot == "sixth" and entry.get("label") != "Top Speed":
                errors.append(f"{prefix} heroMetrics.sixth.label must be 'Top Speed' (got {entry.get('label')!r})")

    # Page colors & colorways
    validate_color(bike.get("pageColor"), f"{prefix} pageColor", errors)
    colorways = bike.get("colorways")
    if isinstance(colorways, list):
        cw_ids: set[str] = set()
        for ci, cw in enumerate(colorways):
            if not isinstance(cw, dict):
                errors.append(f"{prefix} colorways[{ci}] must be an object")
                continue
            cid = cw.get("id")
            if not isinstance(cid, str) or not cid.strip():
                errors.append(f"{prefix} colorways[{ci}].id is empty")
            elif cid in cw_ids:
                errors.append(f"{prefix} duplicate colorway id '{cid}'")
            else:
                cw_ids.add(cid)
            if not isinstance(cw.get("name"), str) or not cw["name"].strip():
                errors.append(f"{prefix} colorways[{ci}].name is empty")
            sw = cw.get("swatchHex")
            if not isinstance(sw, str) or not HEX_COLOR_RE.match(sw):
                errors.append(f"{prefix} colorways[{ci}].swatchHex invalid ({sw!r})")
            validate_color(cw.get("pageColor"), f"{prefix} colorways[{ci}].pageColor", errors)
            if not isinstance(cw.get("image"), str) or not cw["image"].startswith("./assets/bikes/"):
                errors.append(f"{prefix} colorways[{ci}].image invalid ({cw.get('image')!r})")

    # Image existence, side-profile aspect ratio & tyre-metrics.json coverage
    webp_path = ASSETS_DIR / f"{slug}.webp"
    if not webp_path.is_file():
        rel_asset = f"./assets/bikes/{slug}.webp"
        if allow_pending_images:
            pending_images.append(rel_asset)
        else:
            errors.append(f"{prefix} missing required asset {rel_asset}")
    else:
        try:
            w, h = parse_webp_dimensions(webp_path)
            ratio = w / h if h else 0.0
            if ratio < 1.35:
                errors.append(
                    f"{prefix} ./assets/bikes/{slug}.webp aspect ratio {ratio:.2f} ({w}x{h}) < 1.35"
                )
        except Exception as exc:
            errors.append(f"{prefix} failed reading WebP header for {webp_path.name}: {exc}")

        tm = tyre_metrics.get(slug)
        if not isinstance(tm, dict):
            errors.append(f"{prefix} missing calibration entry in assets/bikes/tyre-metrics.json")
        else:
            for k in ("rearTyreXRatio", "frontTyreXRatio"):
                rv = tm.get(k)
                if not isinstance(rv, (int, float)) or not (0.05 <= rv <= 0.95):
                    errors.append(f"{prefix} invalid tyre-metrics.json '{k}': {rv!r}")

    # Cross-field parity (engine, dimensionsWeight, performance)
    eng = bike.get("engine")
    if isinstance(eng, dict):
        if eng.get("peakPowerHp") != bike.get("powerHp"):
            errors.append(f"{prefix} engine.peakPowerHp ({eng.get('peakPowerHp')!r}) != powerHp ({bike.get('powerHp')!r})")
        if eng.get("peakPowerRpm") != bike.get("powerRpm"):
            errors.append(f"{prefix} engine.peakPowerRpm ({eng.get('peakPowerRpm')!r}) != powerRpm ({bike.get('powerRpm')!r})")
        if eng.get("peakTorqueNm") != bike.get("torqueNm"):
            errors.append(f"{prefix} engine.peakTorqueNm ({eng.get('peakTorqueNm')!r}) != torqueNm ({bike.get('torqueNm')!r})")
        if eng.get("peakTorqueRpm") != bike.get("torqueRpm"):
            errors.append(f"{prefix} engine.peakTorqueRpm ({eng.get('peakTorqueRpm')!r}) != torqueRpm ({bike.get('torqueRpm')!r})")
        tq_nm = bike.get("torqueNm")
        lbft = eng.get("peakTorqueLbFt")
        if isinstance(tq_nm, (int, float)) and isinstance(lbft, (int, float)):
            expected_lbft = round(tq_nm * 0.737562, 1)
            if abs(lbft - expected_lbft) > 0.3:
                errors.append(f"{prefix} engine.peakTorqueLbFt ({lbft}) deviates from {tq_nm} Nm -> {expected_lbft} lb-ft")

    dw = bike.get("dimensionsWeight")
    if isinstance(dw, dict):
        for field in ("weightKg", "weightType", "wheelbaseMm", "seatHeightMm"):
            if dw.get(field) != bike.get(field):
                errors.append(f"{prefix} dimensionsWeight.{field} ({dw.get(field)!r}) != {field} ({bike.get(field)!r})")

    perf = bike.get("performance")
    if isinstance(perf, dict) and perf.get("topSpeedKmh") != bike.get("topSpeedKmh"):
        errors.append(f"{prefix} performance.topSpeedKmh ({perf.get('topSpeedKmh')!r}) != topSpeedKmh ({bike.get('topSpeedKmh')!r})")

    # Dyno curve & peak parity
    tel = bike.get("telemetry")
    if not isinstance(tel, dict):
        errors.append(f"{prefix} missing telemetry object")
    else:
        pp = tel.get("peakPower") if isinstance(tel.get("peakPower"), dict) else {}
        pt = tel.get("peakTorque") if isinstance(tel.get("peakTorque"), dict) else {}
        if pp.get("hp") != bike.get("powerHp") or pp.get("rpm") != bike.get("powerRpm"):
            errors.append(f"{prefix} telemetry.peakPower ({pp}) != ({bike.get('powerHp')} @ {bike.get('powerRpm')})")
        if pt.get("nm") != bike.get("torqueNm") or pt.get("rpm") != bike.get("torqueRpm"):
            errors.append(f"{prefix} telemetry.peakTorque ({pt}) != ({bike.get('torqueNm')} @ {bike.get('torqueRpm')})")
        pts = tel.get("curvePoints")
        if not isinstance(pts, list) or not pts:
            errors.append(f"{prefix} telemetry.curvePoints must be a non-empty array")
        else:
            max_hp = max((p.get("hp", -1) for p in pts if isinstance(p, dict)), default=-1)
            max_nm = max((p.get("nm", -1) for p in pts if isinstance(p, dict)), default=-1)
            if isinstance(bike.get("powerHp"), (int, float)) and abs(max_hp - bike["powerHp"]) > 0.05:
                errors.append(f"{prefix} telemetry.curvePoints max hp ({max_hp}) != powerHp ({bike['powerHp']})")
            if isinstance(bike.get("torqueNm"), (int, float)) and abs(max_nm - bike["torqueNm"]) > 0.05:
                errors.append(f"{prefix} telemetry.curvePoints max nm ({max_nm}) != torqueNm ({bike['torqueNm']})")


def main() -> int:
    parser = argparse.ArgumentParser(description="Validate /data/*.json motorcycle catalog entries.")
    parser.add_argument(
        "--allow-pending-images",
        action="store_true",
        help="Report missing ./assets/bikes/<slug>.webp files as pending instead of failing.",
    )
    args = parser.parse_args()

    manifest_path = DATA_DIR / "manifest.json"
    if not manifest_path.is_file():
        print(f"ERROR: Missing {manifest_path}", file=sys.stderr)
        return 1

    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    categories = manifest.get("categories")
    if not isinstance(categories, list) or not categories:
        print("ERROR: data/manifest.json missing 'categories' list", file=sys.stderr)
        return 1

    tyre_metrics_path = ASSETS_DIR / "tyre-metrics.json"
    tyre_metrics: dict[str, Any] = {}
    if tyre_metrics_path.is_file():
        try:
            tyre_metrics = json.loads(tyre_metrics_path.read_text(encoding="utf-8"))
        except Exception as exc:
            print(f"ERROR: Failed parsing {tyre_metrics_path}: {exc}", file=sys.stderr)
            return 1
    else:
        print(f"ERROR: Missing {tyre_metrics_path}", file=sys.stderr)
        return 1

    errors: List[str] = []
    pending_images: List[str] = []
    seen_slugs: set[str] = set()
    total_bikes = 0

    for cat in categories:
        rel_file = cat.get("file")
        if not isinstance(rel_file, str):
            errors.append(f"Manifest category missing 'file': {cat!r}")
            continue
        file_path = (ROOT / rel_file).resolve()
        if not file_path.is_file():
            errors.append(f"Manifest category file not found: {rel_file}")
            continue
        rows = json.loads(file_path.read_text(encoding="utf-8"))
        if not isinstance(rows, list):
            errors.append(f"{rel_file} must contain a JSON array")
            continue
        for bike in rows:
            total_bikes += 1
            validate_bike(
                bike,
                rel_file,
                seen_slugs,
                tyre_metrics,
                errors,
                pending_images,
                allow_pending_images=args.allow_pending_images,
            )

    if total_bikes == 0:
        errors.append("Catalog has 0 bikes across all category files")

    if errors:
        print(f"VALIDATION FAILED ({len(errors)} error(s) across {total_bikes} bikes):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"VALIDATION PASSED: {total_bikes} bikes across {len(categories)} categories verified cleanly.")
    if pending_images:
        print(f"[pending images] ({len(pending_images)}):")
        for asset in pending_images:
            print(f"  - {asset}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
