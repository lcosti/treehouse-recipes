# Treehouse Recipes

A static site for a weekly low-GI family meal plan, built from `meal-plan.json`. One page with anchor navigation per day (`#monday`, `#tuesday`, …).

## Develop

Edit `meal-plan.json`, then regenerate `index.html`:

```sh
node build.js
```

Open `index.html` in a browser, or serve it:

```sh
npx serve .
```

## Files

- `meal-plan.json` — source data
- `build.js` — generator (no dependencies, plain Node)
- `index.html` — pre-rendered output (committed for easy hosting)
- `styles.css` — styling
- `.github/workflows/deploy.yml` — GitHub Pages deploy

## Deploy

Pushing to `main` triggers the workflow at `.github/workflows/deploy.yml`, which runs `node build.js` and publishes to GitHub Pages. Enable Pages once in **Settings → Pages → Source: GitHub Actions**.
