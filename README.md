# Rift Duel

[Play the 3D boss arena](https://tchlin.github.io/rift-duel/)

Pick any of five bosses. Each enters a second phase at half health. **Boss Intel** previews their attacks. Your best clear times and two editable gadget presets stay in this browser.

## Controls

| Action | Keyboard or mouse |
| --- | --- |
| Move and circle the locked target | WASD or arrows |
| Light punches | J or left click, hold to chain |
| Heavy uppercut | K or right click |
| Guard or parry | Hold F or tap just before impact |
| Dodge | Space with a direction, or Space alone to retreat |
| Activate a gadget | 1, 2, 3 |
| Swap presets | G |
| Pause | Esc or P |

On touch devices use the virtual stick, action buttons and gadget icons. Landscape is recommended.

A blue warning means a parry is possible. Red attacks require an evade or enough distance. For incoming projectiles, time the parry to the projectile itself. Exhaust the boss's gold guard meter to open a window for extra damage. Heavy attacks and perfect parries drain guard quickly. A third hit with a heavy strike makes a stronger finisher.

## Gadgets

Click the preset name or an icon on the selection screen to edit. Select three gadgets in slot order for each preset. Switching presets keeps cooldowns.

* **Air Cannon** fires a homing shot.
* **Scale Light** shrinks attack power and temporarily disarms the boss.
* **Time Cloth** suppresses transformations and enemy parries.
* **Warp Gate** moves behind the boss.
* **Guard Dome** negates damage for a short time.
* **Repair Kit** restores health.

## Run and test

Open `index.html` in a WebGL-capable browser. No build step or external asset requests are required. Run `node test.cjs` for deterministic combat tests. GitHub Pages serves the root of the main branch.

* `combat.js` contains the duel simulation and boss patterns.
* `arena.js` creates the 3D models, camera, environment and effects.
* `ui.js` handles menus, controls, sound and local storage.

The 3D models are generated in code. The character selection illustrations and night backdrop are AI-generated. The bundled Three.js library uses the [MIT license](vendor/three-LICENSE.txt). Barlow and Barlow Condensed use the [SIL Open Font License](assets/OFL.txt).
