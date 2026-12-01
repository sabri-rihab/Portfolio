# Portfolio — Education Section: Pixel-Art Journey

Handoff brief for Claude Code. This captures a design discussion between Rihab and Claude (claude.ai, Nov 30 2026). A working prototype is in `education-journey-prototype.html` — open it in a browser to see the agreed direction.

## Owner
Rihab — technical lead and project manager, builds polished, design-conscious full-stack web apps (strong Laravel background). The portfolio should feel crafted, not templated.

## The concept
The education section is the **first thing visitors see**. Instead of a timeline list, it's a short retro pixel-art scene: a mini pixel Rihab runs along a path, stopping at each school, jumping to catch a diploma, then continuing.

### Format decision: scroll-driven animation (not a video, not a game)
- Visitors scroll and the character moves forward. No controls to learn.
- Rejected **video**: passive, often skipped, blurry, heavy to load, and it doesn't show off coding skill.
- Rejected **game**: recruiters skimming portfolios won't learn controls.
- Keep it short: about **5–8 seconds of scrolling** total, with an easy way to skip past it.
- Should be crisp on every screen (pixel-perfect scaling, `image-rendering: pixelated`).

## Visual style
- **Classic retro platformer look** (like old Mario games): blue sky, pixel clouds, rolling green hills, brick ground. Hills and clouds use parallax.
- Do **not** copy Nintendo assets or iconic items (no "?" blocks, no Mario pipes, no characters). Keep it original but in that spirit.
- Pixel font for signs and HUD.

## The character (Rihab)
- Wears a **hijab** in every stage.
- She looks **more mature and professional** at each stage:
  1. **Lycée (2022):** casual — colored hijab, t-shirt, jeans, sneakers.
  2. **OFPPT (2024):** the **white OFPPT uniform (white blouse) with the school logo**. If a logo at pixel scale is too hard, a small colored mark on the chest is enough; the building carries the OFPPT name.
  3. **YouCode (2027):** professional — blazer, darker hijab, and **thin gold glasses**. She starts wearing the glasses **after OFPPT**, so they appear **only in the YouCode stage**.
- Hijab colors: **still to be confirmed with Rihab** (the prototype uses pink → purple → navy as placeholders). Ask her.
- Stage changes should play a small "level-up" sparkle or transformation effect.
- Needs a smooth run cycle, a jump, and idle frames. The final character should be bigger and more detailed than in the prototype.

## Stations (left to right)
| Year | School | Building notes |
|---|---|---|
| 2022 | Lycée (high school) | Moroccan style: beige walls, arched windows, green door, zellige-style tile band. **The Moroccan flag in pixels** (red, green pentagram) on a pole on the roof, gently waving. |
| 2024 | OFPPT | Modern, light walls, blue sign with "OFPPT", blue-ish windows. |
| 2027 | YouCode | Most professional: dark modern building, glass windows, "YOUCODE" sign. |

- 2027 is in the future (today is late 2026). Show it as **"in progress"** or as the current step. Confirm the label with Rihab.
- Each station has a small wooden signpost with the year.
- At each station: the character **jumps, a diploma pops up**, and she **keeps holding it** as she moves on.

## Game feel / progression
- **Coins** along the path, collected as she passes, with a coin counter in the HUD.
- **XP bar** filling as she progresses, and a **level label** (LV 1 → LV 2 → LV 3).
- **Diploma slots** in the HUD (3 slots, filled as each diploma is earned).

## Ending: "Next level"
Something creative showing **she still has a long road ahead**. The prototype does this with:
- a "NEXT LEVEL" signpost,
- brick stairs rising toward the sky,
- a blinking star labeled "LV ?" at the top.

This can be improved, but keep the message: the journey continues.

## Open questions to ask Rihab before building
1. Hijab colors for each stage.
2. The label for YouCode 2027 ("in progress" or something else).
3. Tech stack for the portfolio (she knows Laravel well; confirm what she wants).
4. Whether to draw the sprites in code (canvas / pixel maps, like the prototype) or use custom sprite sheets made in a tool like Aseprite.
5. The rest of the portfolio sections after education.

## Working preference
When giving Rihab multi-step instructions, give **one step at a time** and wait for her to confirm before giving the next.
