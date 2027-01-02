#!/usr/bin/env python3
"""Fill this webapp's derived spiderweb cache, data/spiderweb.json, from the Cedwyn Spiderweb
sourced nodes/edges: gap questions, response patterns, and the sourced graph slice for the case.
Read-only against the spiderweb. data/spiderweb.json is a derived cache: never edit it by hand.

The spiderweb needs a passcode (private, never committed). It is read from the environment as
SPIDERWEB_KEY (or CEDWYN_SPIDERWEB_KEY). If the key is missing or the API cannot be read whole,
the cache is left as it was (exit non-zero), like tools/sync_central.py.

Run manually or from a workflow. The build (build.py) copies data/spiderweb.json to public/data/spiderweb.json.
"""
import json, os, sys, time, datetime, pathlib, urllib.request, urllib.error

ROOT = pathlib.Path(__file__).resolve().parent.parent
BASE = 'https://cedwyn-spiderweb-dev.righteous.workers.dev'
OUT = ROOT / 'data' / 'spiderweb.json'
KEY = os.environ.get('SPIDERWEB_KEY') or os.environ.get('CEDWYN_SPIDERWEB_KEY')

def req(path):
    r = urllib.request.Request(BASE + path, headers={'User-Agent': 'cedwyn-webapp-spiderweb-sync/1.0'})
    if KEY:
        r.add_header('Authorization', 'Bearer ' + KEY)
    with urllib.request.urlopen(r, timeout=60) as f:
        return json.load(f)

if not KEY:
    sys.exit('SPIDERWEB_KEY (or CEDWYN_SPIDERWEB_KEY) is not set; data/spiderweb.json left as it was')

try:
    stats = req('/api/stats')
    graph = req('/api/graph')
    patterns = req('/api/patterns')
    questions = req('/api/questions')
except Exception as e:
    sys.exit(f'spiderweb API could not be read ({e}); data/spiderweb.json left as it was')

nodes = graph.get('nodes') or []
edges = graph.get('edges') or []
sourced_nodes = [n for n in nodes if n.get('source')]
sourced_edges = [e for e in edges if e.get('source')]
record_nodes = [n for n in sourced_nodes if n.get('type') == 'record']

doc = {
    'source': BASE + '/',
    'note': "This webapp's derived spiderweb cache: sourced nodes/edges, response patterns, gap questions and settling-record candidates for the case. Derived and read-only; never edit by hand (tools/sync_spiderweb.py rewrites it).",
    'synced_utc': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ'),
    'spiderweb_version': stats.get('version'),
    'stats': {
        'nodes': stats.get('nodes'),
        'edges': stats.get('edges'),
        'by_type': stats.get('by_type'),
        'node_evidence': stats.get('node_evidence'),
        'edge_evidence': stats.get('edge_evidence'),
        'sourced_nodes': len(sourced_nodes),
        'sourced_edges': len(sourced_edges),
        'gaps': len(questions),
    },
    'patterns': patterns,
    'gaps': questions,
    'nodes': sourced_nodes,
    'edges': sourced_edges,
    'settling_records': record_nodes,
}

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
print('written', len(sourced_nodes), 'sourced nodes,', len(sourced_edges), 'sourced edges,', len(questions), 'gaps,', len(record_nodes), 'settling records')
