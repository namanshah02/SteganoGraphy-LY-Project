"""
Single-file benchmarker + basic instrumentation for VideoSteganoIntegrator

This script bundles the micro-benchmarks and optional Prometheus metrics.

Usage (PowerShell):

# Quick run without LLM-backed tests
python backend\benchmarks\benchmarker_stego.py --runs 10

# Include LLM-backed pipeline (requires GEMINI_API_KEY in env)
python backend\benchmarks\benchmarker_stego.py --runs 3 --include-llm

# Expose Prometheus metrics on port 8000 while running (useful for Grafana)
python backend\benchmarks\benchmarker_stego.py --runs 5 --metrics-port 8000

Results are printed and written to `backend/benchmarks/results_TIMESTAMP.json` by default.
"""

from __future__ import annotations
import argparse
import importlib
import json
import os
import sys
import time
import statistics
from datetime import datetime

try:
    import tracemalloc
    import psutil
except Exception:
    tracemalloc = None
    psutil = None

# Make repo root importable
HERE = os.path.dirname(__file__)
REPO_ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
if REPO_ROOT not in sys.path:
    sys.path.insert(0, REPO_ROOT)

# Import backend utils with graceful fallback
def import_utils():
    try:
        from backend.utils import text_stego, text_stego_llm, coverless, video_stego
        return text_stego, text_stego_llm, coverless, video_stego
    except Exception:
        text_stego = importlib.import_module('backend.utils.text_stego')
        # text_stego_llm may be optional if user doesn't have LLM client setup
        try:
            text_stego_llm = importlib.import_module('backend.utils.text_stego_llm')
        except Exception:
            text_stego_llm = None
        coverless = importlib.import_module('backend.utils.coverless')
        video_stego = importlib.import_module('backend.utils.video_stego')
        return text_stego, text_stego_llm, coverless, video_stego


text_stego, text_stego_llm, coverless, video_stego = import_utils()


def measure_callable(fn, args=(), kwargs=None, runs=10, warmup=1):
    if kwargs is None:
        kwargs = {}

    # optional helpers
    proc = psutil.Process(os.getpid()) if psutil else None

    # Warmup
    for _ in range(max(0, warmup)):
        try:
            fn(*args, **kwargs)
        except Exception:
            pass

    times = []
    if tracemalloc:
        tracemalloc.start()
    rss_before = proc.memory_info().rss if proc else None
    for _ in range(runs):
        t0 = time.perf_counter()
        try:
            fn(*args, **kwargs)
        except Exception:
            pass
        t1 = time.perf_counter()
        times.append(t1 - t0)
    peak = None
    if tracemalloc:
        _, peak = tracemalloc.get_traced_memory()
        tracemalloc.stop()
    rss_after = proc.memory_info().rss if proc else None

    stats = {
        'runs': runs,
        'avg_s': statistics.mean(times) if times else None,
        'min_s': min(times) if times else None,
        'max_s': max(times) if times else None,
        'p50_s': statistics.median(times) if times else None,
        'p90_s': (sorted(times)[int(len(times)*0.9)]) if times else None,
        'p99_s': (sorted(times)[min(len(times)-1, int(len(times)*0.99))]) if times else None,
        'peak_alloc_bytes': peak,
        'rss_before': rss_before,
        'rss_after': rss_after,
    }
    return stats


def bench_text_stego(runs=10):
    secret = "This is a secret message repeated. " * 4
    pw = "benchmark_pw"
    carrier = "This is a carrier text. " * 50
    return measure_callable(text_stego.encrypt_text_stego, args=(secret, carrier, pw), runs=runs)


def bench_text_stego_decrypt(runs=10):
    secret = "Bench secret"
    pw = "benchmark_pw"
    carrier = "Carrier text for decrypt test. " * 10
    stego = text_stego.encrypt_text_stego(secret, carrier, pw)
    return measure_callable(text_stego.decrypt_text_stego, args=(stego, pw), runs=runs)


def bench_coverless(runs=5):
    secret = "Some secret data for coverless generation."
    pw = "coverless_pw"
    # smaller image size for quick benchmarks
    return measure_callable(coverless.generate_synthetic_image, args=(secret, pw, (256, 256)), runs=runs)


def bench_video_embed_extract(runs=5):
    video_bytes = b'\x00' * (1024 * 50)  # 50 KB dummy
    msg = "video secret"
    key = "vid_key"

    embed_stats = measure_callable(video_stego.embed_in_video_metadata, args=(video_bytes, msg, key), runs=runs)
    embedded = video_stego.embed_in_video_metadata(video_bytes, msg, key)
    extract_stats = measure_callable(video_stego.extract_from_video_metadata, args=(embedded, key), runs=runs)

    return {'embed': embed_stats, 'extract': extract_stats}


def bench_llm_pipeline(runs=2):
    if text_stego_llm is None:
        raise RuntimeError('LLM-backed module not available or import failed')
    secret = "LLM secret for benchmark"
    pw = "llm_pw"
    category = "Travel"
    return measure_callable(text_stego_llm.encrypt_text_llm, args=(secret, pw, category), runs=runs)


def run_prometheus_server(port: int):
    try:
        from prometheus_client import start_http_server
    except Exception:
        print('prometheus_client not installed; skipping metrics server')
        return
    start_http_server(port)
    print(f'Prometheus metrics server listening on :{port}')


def main():
    parser = argparse.ArgumentParser(description='Benchmarker for stego utils (single file)')
    parser.add_argument('--runs', type=int, default=10, help='Number of runs for each microbenchmark')
    parser.add_argument('--include-llm', action='store_true', help='Include LLM-backed tests (needs GEMINI_API_KEY)')
    parser.add_argument('--metrics-port', type=int, default=0, help='If set, start Prometheus metrics on this port')
    parser.add_argument('--out', type=str, default=None, help='Write results JSON to given path')
    args = parser.parse_args()

    if args.metrics_port:
        run_prometheus_server(args.metrics_port)

    results = {}

    print('Running text stego encrypt benchmark...')
    results['text_encrypt'] = bench_text_stego(runs=args.runs)
    print(json.dumps(results['text_encrypt'], indent=2))

    print('Running text stego decrypt benchmark...')
    results['text_decrypt'] = bench_text_stego_decrypt(runs=args.runs)
    print(json.dumps(results['text_decrypt'], indent=2))

    print('Running coverless (image synth) benchmark...')
    results['coverless'] = bench_coverless(runs=max(1, args.runs // 2))
    print(json.dumps(results['coverless'], indent=2))

    print('Running video embed/extract benchmark...')
    results['video'] = bench_video_embed_extract(runs=max(1, args.runs // 2))
    print(json.dumps(results['video'], indent=2))

    if args.include_llm:
        print('Running LLM-backed pipeline benchmark (network calls)')
        try:
            results['llm'] = bench_llm_pipeline(runs=max(1, args.runs // 5))
            print(json.dumps(results['llm'], indent=2))
        except Exception as e:
            results['llm_error'] = str(e)
            print('LLM benchmark failed:', e)

    timestamp = datetime.utcnow().strftime('%Y%m%dT%H%M%SZ')
    out_path = args.out or os.path.join(HERE, f'results_{timestamp}.json')
    with open(out_path, 'w', encoding='utf-8') as f:
        json.dump({'timestamp': timestamp, 'results': results}, f, indent=2)

    print('\nWrote results to', out_path)


if __name__ == '__main__':
    main()
