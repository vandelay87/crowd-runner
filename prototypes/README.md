# Prototypes: is the core loop fun?

Throwaway code for issue #4. Never merge this branch. Each folder is one HTML file: open it in a browser.

- `core-loop/`: crowd, lanes and gates. Verdict: a bit boring.
- `forge/`: forge units while a battle rages above. Verdict: liked, but too much to look at.
- `barge/`: slam rivals with one heavy vehicle. **Verdict: this is the one.**
- `barge-horizon/`: the same barge rules seen from behind the car (issue #9). The top button switches between high chase, low chase and top-down, even mid-run. **Verdict: keep the high chase view**, with bends and hills, and a touch faster than the "Faster" setting.
- `run-end/`: how should a run end (issue #10)? The top button switches between the boost bar, one crash, one crash with a rush, and one crash with a save. **Verdict: one crash ends the run, and the bar earns a rush.**
- `combos/`: how should combos score (issue #12)? The top button switches between both, one slam, streak and the old rule. **Verdict: both. Red cars raise the multiplier, more so within one slam; traffic is a bonus.** Rivals arrive alone, then gather.
- `art-style/`: which art style (issue #6)? **The owner chose arcade sprites** over pixel-filtered 3D and crisp 3D, which are in this branch's history (commit 3713074). A bigger car was rejected as too big and tall; the normal-size, flat car with a loose slot machine was "better". The owner then chose the widest cars (24% wider) and fire only behind the car, not in front. Now being judged: a machine that slides across the back seat, a gauge whose thirds are the three reels, **the camera is settled**: height 180, between the two lowest of the five tried. The car sits high up the screen so a thumb does not cover it (chosen by the owner), and the rest of the rush (anime lines, fireworks, music). Spinning tyre tread was tried twice and removed: at this size it looked like tank tracks. Needs the internet for Three.js and the font.
