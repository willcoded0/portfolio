#!/usr/bin/env bash
# Smoke-test the public portfolio chat endpoint.
# Checks health, latency, persona (third person), and no reasoning leakage.
set -u
ENDPOINT="${ENDPOINT:-https://ollama.batmap.win}"
fail=0

echo "== health =="
health=$(curl -s -m 15 "$ENDPOINT/health")
echo "$health"
case "$health" in *'"ok": true'*) ;; *) echo "FAIL: health"; fail=1;; esac

ask() {
  curl -s -m 120 -H 'Content-Type: application/json' \
    -H 'Origin: https://willcoded0.github.io' \
    "$ENDPOINT/api/portfolio-chat" \
    -d "$(python3 -c 'import json,sys;print(json.dumps({"message":sys.argv[1]}))' "$1")"
}

for q in "hi" "how are you hosted?" "what are his strongest skills?" "what is his GPA?"; do
  echo
  echo "== $q =="
  start=$(date +%s.%N)
  out=$(ask "$q")
  dur=$(echo "$(date +%s.%N) - $start" | bc)
  echo "$out"
  printf 'latency: %.2fs\n' "$dur"
  reply=$(printf '%s' "$out" | python3 -c 'import json,sys;print(json.load(sys.stdin).get("reply",""))')
  [ -z "$reply" ] && { echo "FAIL: empty reply"; fail=1; }
  case "$reply" in *"<think>"*|*"</think>"*) echo "FAIL: reasoning leak"; fail=1;; esac
  case "$reply" in *"I am William"*|*"I'm William"*) echo "FAIL: persona drift"; fail=1;; esac
done

echo
[ "$fail" -eq 0 ] && echo "ALL CHECKS PASSED" || echo "SOME CHECKS FAILED"
exit "$fail"
