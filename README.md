# windcloud-cardgame

**Split Stone**: a kung fu duel game in the browser. Pick real moves, put them in order, hit on time, parry and dodge. Three duels, 15 moves, English and Traditional Chinese.

## Play

Download the repository (Code > Download ZIP), unpack it and open `Play.html`. No installation, no internet needed.

## Controls

| Action | Keyboard / mouse | Controller |
|---|---|---|
| Pick moves | 1 to 5, or click | D-pad + A |
| Hit harder, at the moment of the hit | Space | A |
| Parry | Space | A |
| Dodge (the only defence against red attacks) | Shift | B |

You see the enemy's guard and next attack before you choose. After each win you learn one new move.

## Files

- `js/duel.js` rules and flow of a fight, `js/moves.js` moves, opponents and texts
- `js/scene.js` stage and camera, `js/figure.js` and `js/hair.js` people, `js/arena.js` place
- `js/ui.js` cards, bars and controls, `js/sound.js` sound
- `js/model.js`, `clips.js`, `voices.js`, `pics.js`, `sky.js` generated data

## Status

Playable prototype. Tested in the browser with keyboard and mouse; not yet tested with a real controller.

## Credits

See [CREDITS.txt](CREDITS.txt). Motion: Open Motion Project, ACCAD, The Ohio State University, CC BY 3.0, adapted.
