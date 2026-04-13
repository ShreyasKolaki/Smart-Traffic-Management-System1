from __future__ import annotations

import subprocess
import sys
from pathlib import Path


ROOT_DIR = Path(__file__).resolve().parents[1]
GENERATE_SCRIPT = ROOT_DIR / "scripts" / "generate_dataset.py"
TRAIN_SCRIPT = ROOT_DIR / "scripts" / "train_model.py"


def run_script(script_path: Path) -> None:
    subprocess.run([sys.executable, str(script_path)], check=True, cwd=ROOT_DIR)


def main() -> None:
    run_script(GENERATE_SCRIPT)
    run_script(TRAIN_SCRIPT)
    print("Training pipeline completed successfully.")


if __name__ == "__main__":
    main()
