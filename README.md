# Order Up Fruits

Play here: https://isaacfhu.github.io/order-up-game/

Browser game built with TypeScript and the HTML Canvas API.
Swipe your mouse to slice the fruit that matches the current recipe, avoid the ones you must not cut, and score as much as you can before the 60-second timer runs out.

![image-1](images/p-1.png)

## How to play

- **Hold the mouse button and swipe** across the canvas to slice. Your swipe leaves a trail that fades after a few seconds.

- The recipe panel (bottom right) shows what you need:
  - **Ingredients**: slice these fruits the listed number of times to score their points
  - **Do not cut**: slicing these costs you 20 points

- Finishing a recipes gives a bonus (+50) and starts a new recipe.

- When the 60-second timer ends, the round restarts. The score resets, but the high score is kept until you refresh the page.

- Press M to mute or unmute the music.

## Features

- Fruit launched in arcs with gravity, aimed so they stay on screen

- Slicing based on your swipe: fruits split into two halves along the direction of the swipe
- Fading mouse trail

- Recipes drawn from a pool, with per-ingredient point values and a "do not cut" list

- 60-second rounds with automatic restart

- Score and high score display

- Background music and sound effects
  Start screen explaining the rules

## Getting started

**Requirements**

- [Bun](https://bun.com/)

**Run it locally**

```
git clone git@github.com:isaacfhu/order-up-game.git
cd order-up-game
bun run dev
```

Then open the local address printed in the terminal. The project has no dependencies, so there is nothing to install first.
To create a production build in dist/:

```
bun run build
```

## Customizing

**Add a fruit**

1. Add it to `FRUIT_TYPES` in `objects.ts` with a color and a radius.
2. Use its name (spelled the same) in a recipe in `recipe.ts`, either as an ingredient or in the "do not cut" list.
   Names that aren't in `FRUIT_TYPES` still work, but appear as gray circles.

**Add a recipe**

Add an entry to `RECIPE_POOL` in `recipe.ts`:

```typescript
{
  ingredients: [
    { name: "banana", count: 3, points: 10 },
  ],
  doNotCut: ["apple"],
}
```

## External credits

Sound sources:

- Sound effects: https://www.myinstants.com/en/
- Music: https://pixabay.com/music/beats-a-soft-bass-line-161566/
