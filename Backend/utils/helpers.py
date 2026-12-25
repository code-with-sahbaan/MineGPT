from pathlib import Path

def create_dir(paths: list[str]) -> None:
    for path in paths:
        Path(path).mkdir(exist_ok=True)