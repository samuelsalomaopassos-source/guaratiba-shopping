#!/bin/bash
cd /home/claude/shop/site && python3 -m http.server 8765 >/dev/null 2>&1 &
SRV=$!; sleep 1; cd /tmp/intro
while [ $# -gt 0 ]; do timeout 100 node home4.mjs $1 $2 $3 b-sorriso-baiano $4; shift 4; done
kill $SRV 2>/dev/null; true
