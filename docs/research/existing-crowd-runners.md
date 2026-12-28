# How existing crowd runners work

> **Spoiler warning.** This describes real crowd runners in detail. The owner should settle and record their own theme ideas before reading on.

Researched 28 December 2026 for [issue 2](https://github.com/vandelay87/crowd-runner/issues/2). It checks the owner's ideas in [the map](https://github.com/vandelay87/crowd-runner/issues/1); it does not replace them.

## Summary

- The control scheme is standard and proven: slide left and right, fire automatically, shoot numbered gates to improve them.
- The closest existing game is *Real War: Not Fake*, built to match the ads. Its players mostly complain about grinding for upgrades, forced ads and repeated levels. This project has already ruled out the first two.
- The hardest problem looks like balance. Players of endless modes report impossible gate sequences, and difficulty that punishes them for getting stronger.
- "Bigger is easier to hit" is real, but players hate it when a wide crowd simply cannot fit through.
- I found no released game combining a stationary swarm, mixed lanes, one endless run and no upgrades. That is a gap in my search, not proof that none exists.

## How strong is the evidence?

No game was played for this research. How they play comes from store pages, guides and reviews, some from sites that sell game top-ups. Player opinions come from up to 300 US App Store reviews per game: a skewed sample, so treat them as examples, not percentages. Review links open Apple's raw feeds, which change over time, so names and dates are given.

## Findings

### Three kinds of game

| Kind | Example | What you do |
|---|---|---|
| Pure runner | *Count Masters* | Steer a crowd through gates and past obstacles, clash with rival crowds, then [fight a boss][cm-store]. |
| Launcher | *Mob Control* | [Aim and shoot at gates][mc-store] to multiply a mob that attacks enemy bases. |
| Gate shooter | *Last War* and *Last Z* minigames, *Real War*, *Zombie War Survival* | Steer an auto-firing squad while gates, crates and enemies come at you. |

The gate shooter is closest to the owner's idea.

### Core loop and steering

- In *Last War*'s minigame, characters ["automatically shoot"][bluestacks] at zombies from the top of the screen while you move them side to side.
- *Last Z* has ["no shoot button and no aiming"][msy], and the reviewer praises one-finger play.

### Gates

- **Shooting changes the number.** In *Last Z*, a red negative panel costs you people, but [turns positive if you shoot it enough][msy].
- **Some gates are traps.** In *Zombie War Survival*, blue gates climb with every bullet, while red gates ["only get worse the more you shoot them"][zws].
- **Add and multiply suit different moments.** One *Last War* guide notes that a multiplier [scales with your current troop count][hg], so a safe addition can be better early.
- **Other targets compete for bullets.** *Real War* has [weapon cases and tyre stacks][rw-cg] with numbers to shoot down.
- **Players expect honest arithmetic.** *Real War* reviewers complain that gates ignore how many bullets hit (User1283838, [16 Oct 2026][rw2]) and that bullets hit two adjacent gates at once (NormallyDoesntReview, [18 Jan 2026][rw1]).

### Being wanted in two places

*Last War*'s hand-made stages do this. A level 16 guide has you take a multiplier on the left, then ["swiftly shift to the right"][theria] for a gun, then return left to avoid a −180 wall. Another warns that a detour to a barrel can [cost more soldiers than it earns][hg].

**Holding your ground:** I could not confirm a released game built around this. One *Real War* player asked for almost exactly the owner's idea: levels "where you're at a standstill and you have to choose between enemies, more guys, and upgrading your weapon" (Berdly., [15 Dec 2025][rw3]).

*Inference:* "you advance" and "they come to you" may play much the same; what fills each lane matters more.

### Enemies and bosses

Enemies are mostly simple crowds, with a large boss as the peak. *Zombie War Survival* has [one every five levels][zws]. *Real War* ends [some levels with one][rw-cg]. One reviewer wants bosses that stay and fight instead of walking past (danielxmiller, [26 Jan 2026][rw3]).

### Difficulty

- Publisher Supersonic advises that challenge should rise steadily while rewards grow much faster, and that a game should ["start super easy"][supersonic]. Its aim is keeping players, not arcade challenge.
- *Count Masters* gets the opposite complaint: "Level 150 is just as easy as level 1" (PilotKaraoke, [17 Apr 2023][cm2]).

### Length

- Around [30 seconds per level][pg-gate] is described as classic. *Count Masters* players report about 25 seconds (silvermoonhuskies, [13 Jul 2023][cm1]).
- I found no reliable figures for typical endless run length.

### Endless and score-chasing games

- ***Real War: Not Fake*.** Its endless mode [tracks a high score][nbc]. Reviews show what goes wrong:
  - **Unfair sequences.** With 100 men you could "get -60 gates three times in a row", or be overwhelmed by the first wave (BeastOfficial, [12 Apr 2026][rw2]).
  - **Punished for growing.** One player only passed 400 points by staying "as weak as possible" early on (Wagesanity, [7 Dec 2025][rw2]). Another says targets scale with your firepower, and should scale with time instead (danielxmiller, [26 Jan 2026][rw3]).
  - One player asks for the mode to return (ImAPerson2016, [28 Jul 2026][rw3]); I could not confirm its current state.
- ***Hero Squad!*** has an endless mode, though it is an arena-style squad game. Players report slowdown after about five minutes (SactoJosh, [3 Feb 2022][hs1]) and a safe corner for farming rewards (BlahBlahBlah somthing catchy, [12 Apr 2022][hs1]).
- ***Zombie War Survival*** runs in the browser and advertises [endless waves][zws], but also has levels and upgrades between runs.

### What players like

- Growth. *Last Z*'s reviewer enjoys starting with one person and ending with [a wide line of soldiers][msy].
- Speed of growth: "What made the ads so appealing was the speed of progression" (123Anna5, [30 Aug 2026][rw2]).
- Getting the advertised game at last. *Real War* holds [4.3 from about 10,000 App Store ratings][rw-store] and [8.3 from about 74,000 CrazyGames votes][rw-cg].

### What players complain about

1. **Ads**, especially in *Count Masters*, *Mob Control* and *Real War*.
2. **Upgrades replacing skill.** "You are being rewarded not for how well you play but for how long you play" (yamdankee, [6 May 2026][rw1]).
3. **Repetition.** *Count Masters* levels are random but use "the same 5 obstacles" (decker122, [5 Sep 2022][cm1]).
4. **Luck beating skill.** One player blames losses on gates that "weren't good enough" (GavioGames, [23 Jun 2023][cm2]).
5. **Crowds that cannot fit.** In *Count Masters* a big crowd fills the path and is crushed by obstacles, so some levels feel unwinnable "even if you play perfectly" (A.dub.alva, [31 Aug 2021][cm1]).

### Ads versus the real games

- *Last War* and *Last Z* do contain the advertised shooting, but are mostly base-building strategy games. A *Last War* reviewer calls it "a very small part of the game" (Willy1587, [12 Feb 2026][lw1]). In *Last Z*, [shooting shrinks as town-building grows][msy].
- UK regulator rulings cover close relatives. In 2022 the ASA found Rivergame's ads for *Top War* [misleading][asa-top]. PocketGamer.biz [credits *Last War* to Rivergame][pg-lw] too. In 2026 it rejected a defence based on a [60-second minigame][asa-vistrex] in *Idle Zombie Miner*, because it was not core gameplay.
- I found no ASA ruling on *Last War* or *Last Z* themselves.

## Compared with the owner's ideas

### Supported

| Idea | Why |
|---|---|
| Left and right only, automatic fire | Standard across gate shooters, and praised as easy to pick up. |
| No upgrades, currency or unlocks | Directly answers a repeated complaint about *Real War*. |
| One endless, generated run | Reviewers ask for it: "an actual endless mode with randomly generated enemy positions" (Bardle-Doo, [17 Apr 2026][rw1]). |
| Wanted in two places at once | Already creates the interesting choices in *Last War*'s harder stages. |
| Spending time to activate a gate | Shooting a gate to raise its number is this idea in a proven form. |
| Mixed lanes | Fits complaints about repetition. |
| Always one survivable choice | Its absence is a specific complaint about *Real War*'s endless mode. |

### Challenged

- **Bigger is not always better.** The effect is real, but it annoys players when losses are unavoidable. *Inference:* it needs gaps that a large swarm can get through with skill, and a visible reason to risk growing. Otherwise staying small becomes the best strategy, as one *Real War* player found.
- **The same difficulty at the same moment for everyone.** This avoids punishing growth, but brings the opposite risk: early luck or skill can snowball until the run is trivial, or a weak start can become hopeless. The rule needs testing at both extremes.
- **Fairness.** "One survivable choice" is not enough if the swarm cannot reach it in time, cannot fit, or is left too weak for what follows. *Inference:* fairness has to be checked over a sequence, not one row at a time.
- **Runs of 2 to 8 minutes.** That is far longer than the 30-second norm. Variety must last much longer than in the games above.
- **Weapon combinations.** The evidence is mixed. Players want pickups that matter during the run (IH8MobileGaming, [23 Sep 2026][rw1]), but are confused when a higher-level gun is weaker (NormallyDoesntReview, [18 Jan 2026][rw1]). I found no gate shooter with well-documented weapon combinations.

### Missed

Questions the ideas do not answer yet:

- **What does shooting do to a gate?** Does it raise the number, unlock the gate, or both? Is there a cap, and can shooting ever make it worse?
- **Add or multiply?** Multipliers favour whoever is already ahead, which affects both scoring and fairness.
- **What happens to a gate or crate you ignore?** Does it pass harmlessly or hit you? In *Zombie War Survival*, an unbroken upgrade wheel [smashes through your troops][zws].
- **Where do bullets go?** A wide swarm can hit two lanes at once. That could weaken the central dilemma, or become a real benefit of size.
- **Is there a limit on swarm size?** *Count Masters* players noticed when extra runners stopped improving their score (A.dub.alva, [31 Aug 2021][cm1]). Long runs also need to stay smooth on phones.
- **Can players stall?** If points come from kills, a safe spot or deliberately weak play could be exploited.
- **What breaks up the run?** Bosses are the usual answer.
- **How fast is the first minute?** Quick growth is much of the appeal, and a slow start is a repeated complaint.

## Could not verify

- How any of these games feel to play, or their exact numbers and spawn rules.
- A released game with a stationary swarm and separate lanes, although the owner may have seen one in an ad.
- Google Play reviews and coverage of the *Those Games* parody collections, which did not load. Search results described number puzzles there, but no crowd shooter.

[cm-store]: https://apps.apple.com/us/app/count-masters-crowd-runner-3d/id1568245971
[mc-store]: https://apps.apple.com/us/app/mob-control/id1562817072
[rw-store]: https://apps.apple.com/us/app/real-war-not-fake/id6753818799
[rw-cg]: https://www.crazygames.com/game/real-war-not-fake-sno
[zws]: https://www.crazygames.com/game/zombie-war-survival
[bluestacks]: https://www.bluestacks.com/blog/game-guides/last-warsurvival-game/lws-beginners-guide-en.html
[msy]: https://m-s-y.com/en/app/review/last-z-survival-shooter/
[hg]: https://heaven-guardian.com/last-war-frontline-breakthrough-guide/
[theria]: https://theriagames.com/last-war-survival/guides/frontline-breakthrough-level-16
[supersonic]: https://supersonic.com/learn/blog/how-to-design-a-hit-gate-runner-the-basics-and-best-practices/
[pg-gate]: https://www.pocketgamer.biz/the-method-in-the-madness-how-to-make-a-successful-gate-runner-game/
[pg-lw]: https://www.pocketgamer.biz/game-analysis-exploring-rivergames-last-war-ua-scaling-strategy/
[nbc]: https://www.notebookcheck.net/Someone-actually-made-one-of-those-fake-ad-games-and-it-s-pretty-good.1188256.0.html
[asa-top]: https://www.asa.org.uk/rulings/rivergame-ltd-g22-1166092-rivergame-ltd.html
[asa-vistrex]: https://www.asa.org.uk/rulings/vistrex-ltd.html
[rw1]: https://itunes.apple.com/us/rss/customerreviews/page=1/id=6753818799/sortby=mostHelpful/json
[rw2]: https://itunes.apple.com/us/rss/customerreviews/page=2/id=6753818799/sortby=mostHelpful/json
[rw3]: https://itunes.apple.com/us/rss/customerreviews/page=3/id=6753818799/sortby=mostHelpful/json
[cm1]: https://itunes.apple.com/us/rss/customerreviews/page=1/id=1568245971/sortby=mostHelpful/json
[cm2]: https://itunes.apple.com/us/rss/customerreviews/page=2/id=1568245971/sortby=mostHelpful/json
[hs1]: https://itunes.apple.com/us/rss/customerreviews/page=1/id=1563184601/sortby=mostHelpful/json
[lw1]: https://itunes.apple.com/us/rss/customerreviews/page=1/id=6448786147/sortby=mostHelpful/json
