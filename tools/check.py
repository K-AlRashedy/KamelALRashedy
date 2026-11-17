import os
import sys
import json
import re

root = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
failures = 0

def check_file(rel):
    global failures
    p = os.path.join(root, rel)
    if not os.path.isfile(p):
        print(f"Missing file: {rel}")
        failures += 1
        return False
    if os.path.getsize(p) == 0:
        print(f"Empty file: {rel}")
        failures += 1
        return False
    return True

# Read projects.js
projects_path = os.path.join(root, 'projects.js')
with open(projects_path, 'r', encoding='utf-8') as f:
    text = f.read()

match = re.search(r'window\.PORTFOLIO_PROJECTS\s*=\s*(\[[\s\S]*?\]);', text)
if not match:
    print("Could not parse PORTFOLIO_PROJECTS in projects.js")
    sys.exit(1)

projects = json.loads(match.group(1))
ids = set()
for p in projects:
    pid = p['id']
    if pid in ids:
        print(f"Duplicate project: {pid}")
        failures += 1
    ids.add(pid)
    for key in ['title', 'subtitle', 'description']:
        if not p.get(key, {}).get('en') or not p.get(key, {}).get('ar'):
            print(f"Missing translation: {pid} {key}")
            failures += 1
    check_file('assets/images/' + p['image'])
    if p.get('coverFile'):
        check_file('assets/images/' + p['coverFile'])
    for fn in [p.get('coverModel'), p.get('mobileModel')]:
        if fn:
            check_file('assets/models/' + fn)
    for m in p.get('media', []):
        check_file('assets/images/' + m[0])
    if p.get('video'):
        check_file('assets/media/' + p['video'])
    for d in p.get('downloads', []):
        check_file(d[0])
    
    rel_model = 'assets/models/' + p['model']
    if check_file(rel_model):
        model_path = os.path.join(root, rel_model)
        size_mb = os.path.getsize(model_path) / (1024 * 1024)
        print(f"{pid}: {rel_model} ({size_mb:.2f} MB)")

# Read app.js translations
app_path = os.path.join(root, 'app.js')
with open(app_path, 'r', encoding='utf-8') as f:
    app_text = f.read()

def parse_dict(raw):
    # Matches key: 'val' or key: "val"
    tokens = re.findall(r'(\b\w+)\s*:\s*(?:\'[^\']*\'|"[^"]*")', raw)
    return set(tokens)

en_section = re.search(r'en\s*:\s*\{([\s\S]*?)\}\s*,\s*ar\s*:', app_text)
ar_section = re.search(r'ar\s*:\s*\{([\s\S]*?)\}\s*\n\};', app_text)

if en_section and ar_section:
    en_keys = parse_dict(en_section.group(1))
    ar_keys = parse_dict(ar_section.group(1))
    diff_en = en_keys - ar_keys
    diff_ar = ar_keys - en_keys
    if diff_en:
        print(f"Keys in EN but not in AR: {diff_en}")
        failures += 1
    if diff_ar:
        print(f"Keys in AR but not in EN: {diff_ar}")
        failures += 1
    print(f"Total translation keys: {len(en_keys)} (EN), {len(ar_keys)} (AR)")
else:
    print("Could not extract translation blocks in app.js")
    failures += 1

print(f"Summary: {len(projects)} projects checked. Failures: {failures}")
sys.exit(0 if failures == 0 else 1)
