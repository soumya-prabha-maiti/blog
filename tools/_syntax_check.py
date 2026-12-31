"""Extract the last inline <script> from a post and write it for node --check."""
import re
import sys

html = open(sys.argv[1]).read()
blocks = re.findall(r"<script>(.*?)</script>", html, re.S)
print("inline script blocks:", len(blocks))
open("/tmp/attn_check.js", "w").write(blocks[-1])
