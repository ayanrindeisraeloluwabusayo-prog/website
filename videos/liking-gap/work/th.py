import sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/opt/pw-browsers/chromium');g=b.new_page(viewport=dict(width=4320,height=1920));g.goto('file:///home/user/website/videos/liking-gap/motion/thumbs.html');g.wait_for_timeout(800);g.reload();g.wait_for_timeout(800);g.screenshot(path=sys.argv[1])
