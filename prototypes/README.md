# Prototypes: is the core loop fun?

Throwaway code for issue #4. Never merge this branch. Each folder is one HTML file: open it in a browser.

- `core-loop/`: crowd, lanes and gates. Verdict: a bit boring.
- `forge/`: forge units while a battle rages above. Verdict: liked, but too much to look at.
- `barge/`: slam rivals with one heavy vehicle. **Verdict: this is the one.**
- `barge-horizon/`: the same barge rules seen from behind the car (issue #9). The top button switches between high chase, low chase and top-down, even mid-run. **Verdict: keep the high chase view**, with bends and hills, and a touch faster than the "Faster" setting.
- `run-end/`: how should a run end (issue #10)? The top button switches between the boost bar, one crash, one crash with a rush, and one crash with a save. **Verdict: one crash ends the run, and the bar earns a rush.**
- `combos/`: how should combos score (issue #12)? The top button switches between both, one slam, streak and the old rule. **Verdict: both. Red cars raise the multiplier, more so within one slam; traffic is a bonus.** Rivals arrive alone, then gather.
- `art-style/`: which art style (issue #6)? **Arcade sprites**, chosen over pixel-filtered 3D and crisp 3D (both in this branch's history, commit 3713074). Settled with it: one low camera (height 180), the car high up the screen so a thumb does not cover it, cars 24% wider, a flat convertible with the slot machine loose in the back seat, a gauge whose thirds are the three reels, and a rush with fire behind the car only, anime lines, fireworks and music. Rejected: a bigger, taller car; fire at the front; tyres that stick out; moving tyre tread, which looked like tank tracks. Your car swings its nose out when you steer, pivoting at the back wheels like OutRunners. This sets the direction, not the final art. Not yet tested on a phone. Needs the internet for Three.js and the font.
- `slot-machine/`: does the slot machine make wrecks more exciting, or is it too much at once (issue #18)? The yellow button switches between everything, chain reactions only, and neither (`?variant=all`, `crash`, `before`). More has buttons to try each power-up and watch each crash. Built on `art-style/`. Verdict: not yet played by the owner.
