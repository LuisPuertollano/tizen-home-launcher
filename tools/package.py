#!/usr/bin/env python3
"""Packs src/ into dist/TizenHomeLauncher-unsigned.wgt and prints its SHA-256.

    python3 tools/package.py

TVs only install signed packages: sign and install it with Apps2Samsung CLI (see README.md). src/js/config.local.js
goes in when it exists (your settings, and your Jellyfin token if you set one: keep the .wgt private then).
"""
import hashlib
import os
import sys
import xml.dom.minidom
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'src')
OUT = os.path.join(ROOT, 'dist', 'TizenHomeLauncher-unsigned.wgt')


def main():
    xml.dom.minidom.parse(os.path.join(SRC, 'config.xml'))   # a broken manifest only fails on the TV
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    names = []
    with zipfile.ZipFile(OUT, 'w', zipfile.ZIP_DEFLATED) as z:
        for root, _, files in os.walk(SRC):
            for f in sorted(files):
                path = os.path.join(root, f)
                name = os.path.relpath(path, SRC).replace(os.sep, '/')
                z.write(path, name)
                names.append(name)
    if 'js/config.local.js' not in names:
        print('No src/js/config.local.js: the example settings go in (copy config.example.js to make yours).')
    with open(OUT, 'rb') as f:
        digest = hashlib.sha256(f.read()).hexdigest()
    print('Built %s (%d files, %d KB)\nsha256 %s' % (os.path.relpath(OUT, ROOT), len(names), os.path.getsize(OUT) // 1024, digest))
    return 0


if __name__ == '__main__':
    sys.exit(main())
