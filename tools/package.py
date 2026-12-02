"""Build the release download: the extension, the Windows launcher and the mpv settings."""
import json
import pathlib
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
version = json.loads((ROOT / 'src' / 'manifest.json').read_text(encoding='utf-8'))['version']
target = ROOT / 'dist' / f'{ROOT.name.lower()}-{version}.zip'
target.parent.mkdir(exist_ok=True)
FOLDERS = {'src': 'extension', 'launcher': 'launcher', 'mpv/portable_config': 'mpv/portable_config'}

with zipfile.ZipFile(target, 'w', zipfile.ZIP_DEFLATED) as archive:
    for source, name in FOLDERS.items():
        for file in sorted((ROOT / source).rglob('*')):
            if file.is_file() and file.suffix != '.log' and 'shaders' not in file.parts:
                archive.write(file, f'{name}/{file.relative_to(ROOT / source).as_posix()}')
    archive.write(ROOT / 'README.md', 'README.md')
print(f'Created {target.relative_to(ROOT)}')

# the Chrome Web Store takes the extension alone
store = ROOT / 'dist' / f'play-in-mpv-store-{version}.zip'
with zipfile.ZipFile(store, 'w', zipfile.ZIP_DEFLATED) as archive:
    for file in sorted((ROOT / 'src').rglob('*')):
        if file.is_file():
            archive.write(file, file.relative_to(ROOT / 'src').as_posix())
print(f'Created {store.relative_to(ROOT)}')
