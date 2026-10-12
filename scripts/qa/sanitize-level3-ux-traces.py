"""Publish Playwright traces with session material removed; retain originals only in ignored storage."""
import json
import pathlib
import re
import zipfile

root = pathlib.Path(__file__).resolve().parents[2]
state = json.loads((root / '.local-backups/level3-ux-state.json').read_text())
out = pathlib.Path(state['artifact'])
private = root / '.local-backups'
credentials = json.loads((private / 'level3-ux-credentials.json').read_text())
passwords = {json.loads(file.read_text())['password'] for file in private.glob('level3-ux-*credentials.json')}
secrets = set(passwords)
redacted = 0

def clean(obj):
    global redacted
    if isinstance(obj, list):
        return [clean(x) for x in obj]
    if isinstance(obj, dict):
        if str(obj.get('name', '')).lower() in ('cookie', 'set-cookie', 'authorization', 'proxy-authorization'):
            if isinstance(obj.get('value'), str):
                secrets.add(obj['value'])
            obj['value'] = '[REDACTED]'
            redacted += 1
        result = {}
        for key, val in obj.items():
            if key.lower() in ('password', 'token', 'idtoken', 'accesstoken', 'refreshtoken', 'cookies', 'authorization'):
                if isinstance(val, str):
                    secrets.add(val)
                result[key] = [] if isinstance(val, list) else '[REDACTED]'
                redacted += 1
            else:
                result[key] = clean(val)
        return result
    return obj

results = []
for source in sorted(private.glob('level3-ux-*-private-trace.zip')):
    destination = out / source.name.replace('-private', '-sanitized')
    entries = []
    with zipfile.ZipFile(source) as archive:
        # Keep one real screencast frame per second per page; preserve all action/DOM/network events.
        frames = [json.loads(line) for line in archive.read('trace.trace').decode().splitlines()
                  if json.loads(line).get('type') == 'screencast-frame']
        keep_frames, last_time, last_frame = set(), {}, {}
        for frame in frames:
            page = frame['pageId']
            if frame['timestamp'] - last_time.get(page, -10000) >= 1000:
                keep_frames.add(frame['file'])
                last_time[page] = frame['timestamp']
            last_frame[page] = frame['file']
        keep_frames.update(last_frame.values())
        for entry in archive.infolist():
            if entry.filename.startswith('screencast/') and entry.filename not in keep_frames:
                continue
            data = archive.read(entry.filename)
            try:
                text = data.decode('utf-8')
                if entry.filename == 'trace.trace':
                    text = '\n'.join(line for line in text.splitlines()
                                     if json.loads(line).get('type') != 'screencast-frame'
                                     or json.loads(line)['file'] in keep_frames)
                lines = text.splitlines()
                if lines and all(line.startswith(('{', '[')) for line in lines if line.strip()):
                    try:
                        text = '\n'.join(json.dumps(clean(json.loads(line)), ensure_ascii=False) for line in lines if line.strip())
                    except json.JSONDecodeError:
                        try:
                            text = json.dumps(clean(json.loads(text)), ensure_ascii=False)
                        except json.JSONDecodeError:
                            pass
                entries.append((entry.filename, text))
            except UnicodeDecodeError:
                entries.append((entry.filename, data))
    with zipfile.ZipFile(destination, 'w', compression=zipfile.ZIP_DEFLATED) as archive:
        for name, data in entries:
            if isinstance(data, str):
                for secret in secrets:
                    if secret and len(secret) > 5:
                        data = data.replace(secret, '[REDACTED]')
                data = re.sub(r'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+', '[REDACTED]', data)
                assert credentials['password'] not in data
                data = data.encode('utf-8')
            archive.writestr(name, data)
    with zipfile.ZipFile(destination) as archive:
        assert archive.testzip() is None
    results.append({'file': destination.name, 'bytes': destination.stat().st_size})

(out / 'trace-sanitization.json').write_text(json.dumps({'redactedFields': redacted, 'files': results, 'passwordAndJwtScan': 'PASS', 'screencast': 'One original frame per second per page; all action, DOM and network events retained.'}, indent=2))
print(json.dumps({'traces': len(results), 'redactedFields': redacted, 'passwordAndJwtScan': 'PASS'}))

# Independently scan all shareable artifacts, including the contents of every ZIP.
hits, scanned = [], 0
token_pattern = re.compile(rb'eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+')
password_bytes = [value.encode() for value in passwords]
for artifact in out.rglob('*'):
    if not artifact.is_file():
        continue
    if artifact.suffix == '.zip':
        with zipfile.ZipFile(artifact) as archive:
            blobs = [(artifact.name + '/' + name, archive.read(name)) for name in archive.namelist()]
    else:
        blobs = [(artifact.name, artifact.read_bytes())]
    for name, data in blobs:
        scanned += 1
        if any(value in data for value in password_bytes) or token_pattern.search(data):
            hits.append(name)
assert not hits, 'Sensitive material detected in: ' + ', '.join(hits)
(out / 'artifact-privacy-scan.json').write_text(json.dumps({'scannedEntries': scanned, 'passwordOrJwtHits': hits}, indent=2))
print(json.dumps({'scannedEntries': scanned, 'passwordOrJwtHits': hits}))
