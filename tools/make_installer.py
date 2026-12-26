"""Writes the files the web installer reads. Run after the firmware is in web/firmware/.

    python3 tools/make_installer.py v1.0.0
"""
import json, sys
from pathlib import Path

out = Path(__file__).resolve().parent.parent / "web" / "firmware"
version = (sys.argv[1] if len(sys.argv) > 1 else "dev")[:12]
for board, chip in (("camera", "ESP32-S3"), ("amoled", "ESP32-S3")):
    parts = [(f"{board}-bootloader.bin", 0x0), (f"{board}-partitions.bin", 0x8000), (f"{board}.bin", 0x10000)]
    missing = [p for p, _ in parts if not (out / p).exists()]
    if missing:
        sys.exit(f"missing in {out}: {', '.join(missing)}")
    # The memory at 0x9000, where he keeps his looks and friends, is not in the list, so updating leaves it alone.
    (out / f"{board}.json").write_text(json.dumps({
        "name": f"Stargotchi ({board})", "version": version, "new_install_prompt_erase": True,
        "builds": [{"chipFamily": chip, "parts": [{"path": p, "offset": o} for p, o in parts]}]}, indent=2))
(out / "release.json").write_text(json.dumps({"version": version}))
print("installer ready:", version)
