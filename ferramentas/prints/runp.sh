#!/bin/bash
cd /home/claude/shop/site && python3 -m http.server 8765 >/dev/null 2>&1 &
SRV=$!; sleep 1; cd /tmp/intro
while [ $# -gt 0 ]; do timeout 100 node post.mjs $1 $2 $3 $4 $5; shift 5; done
kill $SRV 2>/dev/null; true
