"""Find every hard cut in a render and flag shots that last only a few frames (flash frames)."""
import sys, json, subprocess, numpy as np, cv2
v = sys.argv[1]; maxf = int(sys.argv[2]) if len(sys.argv) > 2 else 4
cap = cv2.VideoCapture(v); fps = cap.get(cv2.CAP_PROP_FPS)
prev = None; diffs = []
while True:
    ok, fr = cap.read()
    if not ok: break
    g = cv2.cvtColor(cv2.resize(fr, (240, 135)), cv2.COLOR_BGR2HSV)
    h = cv2.calcHist([g], [0, 1, 2], None, [16, 8, 8], [0, 180, 0, 256, 0, 256]); cv2.normalize(h, h)
    small = cv2.resize(cv2.cvtColor(fr, cv2.COLOR_BGR2GRAY), (96, 54)).astype(np.float32)
    if prev is not None:
        hd = cv2.compareHist(prev[0], h, cv2.HISTCMP_BHATTACHARYYA)
        pd = float(np.abs(small - prev[1]).mean()) / 255
        diffs.append(max(hd, pd * 2.2))
    else:
        diffs.append(0.0)
    prev = (h, small)
d = np.array(diffs)
cuts = [i for i in range(1, len(d)) if d[i] > float(sys.argv[3] if len(sys.argv) > 3 else 0.35) and d[i] > 3 * np.median(d[max(0, i - 8):i + 8])]
print(f"{len(d)} frames @ {fps:.3f} fps, {len(cuts)} cuts")
bad = []
for a, b in zip(cuts, cuts[1:]):
    if b - a <= maxf:
        bad.append((a, b))
        print(f"FLASH: {b - a} frame(s) at frame {a} ({a / fps:.3f}s) -> {b} ({b / fps:.3f}s)")
json.dump({"cuts": cuts, "flashes": bad, "fps": fps}, open(v + ".cuts.json", "w"))

