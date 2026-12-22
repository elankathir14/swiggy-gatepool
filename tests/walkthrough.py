"""Browser journey test and draft video. Needs: pip install playwright; a running server."""
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:3001"
OUT = Path(__file__).parent / "output"
OUT.mkdir(exist_ok=True)

with sync_playwright() as p:
    browser = p.chromium.launch()
    context = browser.new_context(viewport={"width": 1280, "height": 720}, record_video_dir=str(OUT), record_video_size={"width": 1280, "height": 720})
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.request.post(f"{BASE}/api/demo/reset")

    def caption(text, wait=3200):
        page.evaluate("""t => { let c = document.getElementById('cap'); if (!c) { c = document.createElement('div'); c.id = 'cap';
          c.style.cssText = 'position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:99;background:#18181b;color:#fff;padding:12px 20px;border-radius:12px;font:600 18px sans-serif;max-width:90%;text-align:center;pointer-events:none';
          document.body.appendChild(c); } c.textContent = t; }""", text)
        page.wait_for_timeout(wait)

    def nav(label):
        page.locator("header nav").get_by_role("link", name=label, exact=True).click()

    def show(locator):
        locator.evaluate("el => el.scrollIntoView({behavior: 'smooth', block: 'center'})")
        page.wait_for_timeout(700)

    page.goto(BASE)
    caption("GatePool: independent hostel orders, one shared gate drop. Demo data, simulated payments.", 4500)
    page.get_by_role("link", name="Open GatePool").click()
    page.get_by_text("Smart matches").wait_for()
    caption("Campus dashboard: open pools, closing alerts and rule-based matches", 4500)
    nav("Pools")
    page.get_by_test_id("GP-001").wait_for()
    caption("Discover pools and filter by restaurant, gate or time")
    page.get_by_test_id("GP-001").get_by_role("button", name="Join pool").click()
    page.get_by_text("My cart").wait_for()
    caption("Join without knowing the other students")
    add = page.get_by_role("button", name="Add Chicken biryani")
    show(add)
    add.click()
    pay = page.get_by_role("link", name="Review my payment")
    pay.wait_for()
    show(page.get_by_text("Shared pool order"))
    caption("My cart stays separate from the pool's combined order", 4000)
    pay.click()
    page.get_by_text("Total payable").wait_for()
    caption("Pay only for your own food plus an illustrative delivery share", 4000)
    page.get_by_role("button", name="Confirm simulated payment").click()
    page.get_by_text("Delivery tracking").wait_for()
    caption("Payment is simulated. Tracking begins.")
    button = page.get_by_role("button", name="Close pool and confirm order")
    show(button)
    button.click()
    for n in range(4):
        page.get_by_role("button", name="Show next status").click()
        caption("Demo control stands in for restaurant and rider updates", 1500)
    code_box = page.get_by_test_id("pickup-code")
    code_box.wait_for()
    show(code_box)
    caption("Ready at the gate: enter the pickup code")
    page.get_by_label("Enter the code at the gate").fill(code_box.inner_text())
    page.get_by_role("button", name="Complete pickup").click()
    done = page.get_by_text("Pickup complete")
    done.wait_for()
    show(done)
    caption("Order completed")
    page.get_by_role("link", name="View dashboard").click()
    page.get_by_text("Smart matches").wait_for()
    caption("Dashboard updates with savings and reward points", 4000)
    nav("Admin")
    page.get_by_text("Admin analytics").wait_for()
    caption("Admin view: demonstration metrics to measure in a real pilot", 4500)
    video = page.video.path()
    context.close()
    shutil.move(video, OUT / "gatepool-draft-walkthrough.webm")

    # Phone-width check on every page
    phone = browser.new_page(viewport={"width": 375, "height": 812})
    phone.on("pageerror", lambda e: errors.append(str(e)))
    for path in ["/", "/dashboard", "/discover", "/create", "/restaurants", "/restaurants/r1", "/pools/1", "/pools/1/checkout", "/pools/1/tracking", "/profile", "/analytics"]:
        phone.goto(BASE + path)
        phone.wait_for_load_state("networkidle")
        overflow = phone.evaluate("document.documentElement.scrollWidth - window.innerWidth")
        print(path, "overflow px:", overflow)
        phone.screenshot(path=str(OUT / f"phone{path.replace('/', '-')}.png"))

    # Create-pool form
    phone.goto(BASE + "/create")
    phone.get_by_label("Restaurant").select_option("r2")
    phone.get_by_label("Hostel gate").select_option(index=1)
    phone.get_by_role("button", name="Create pool").click()
    phone.get_by_text("GP-005").wait_for()
    print("create pool: ok")
    page = browser.new_page()
    page.request.post(f"{BASE}/api/demo/reset")
    browser.close()
    print("page errors:", errors)
