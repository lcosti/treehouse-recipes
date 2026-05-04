const fs = require("fs");
const path = require("path");

const data = JSON.parse(fs.readFileSync(path.join(__dirname, "meal-plan.json"), "utf8"));

const escape = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const FRACTIONS = { 0.25: "¼", 0.5: "½", 0.75: "¾", 0.33: "⅓", 0.67: "⅔" };

function formatAmount(amount) {
  if (amount === null || amount === undefined) return "";
  if (FRACTIONS[amount]) return FRACTIONS[amount];
  if (Number.isInteger(amount)) return String(amount);
  return String(amount);
}

function formatIngredient({ amount, unit, name }) {
  const a = formatAmount(amount);
  const u = unit ? unit : "";
  let qty = "";
  if (a && u) {
    qty = u.length <= 2 || u === "tbsp" || u === "tsp" ? `${a}${u}` : `${a} ${u}`;
    if (u === "tbsp" || u === "tsp" || u === "handful" || u === "ml") qty = `${a} ${u}`;
    if (u === "g" || u === "ml") qty = `${a}${u}`;
  } else if (a) {
    qty = a;
  }
  return qty ? `<span class="ing-qty">${escape(qty)}</span> ${escape(name)}` : escape(name);
}

function formatTimer(seconds) {
  if (!seconds) return "";
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins === 0) return `${secs}s`;
  if (secs === 0) return `${mins} min`;
  return `${mins} min ${secs}s`;
}

function giClass(gi) {
  if (gi <= 40) return "gi-low";
  if (gi <= 55) return "gi-mid";
  return "gi-high";
}

function renderNav(meals) {
  const links = meals
    .map((m) => `<a href="#${escape(m.id)}" class="nav-day"><span>${escape(m.day.slice(0, 3))}</span></a>`)
    .join("");
  return `<nav class="day-nav" aria-label="Days of the week"><a href="#top" class="nav-home">Home</a>${links}</nav>`;
}

function renderMeal(meal) {
  const tags = (meal.tags || [])
    .map((t) => `<span class="tag">${escape(t)}</span>`)
    .join("");

  const ingredients = meal.ingredients
    .map((ing) => `<li>${formatIngredient(ing)}</li>`)
    .join("");

  const steps = meal.steps
    .map((step, i) => {
      const timer = step.timer_seconds
        ? `<span class="step-timer" title="Approximate timer">⏱ ${escape(formatTimer(step.timer_seconds))}</span>`
        : "";
      return `<li class="step">
            <div class="step-head">
              <span class="step-num">${i + 1}</span>
              <h4 class="step-title">${escape(step.title)}</h4>
              ${timer}
            </div>
            <p class="step-instruction">${escape(step.instruction)}</p>
          </li>`;
    })
    .join("");

  const swap = meal.swap
    ? `<div class="swap"><span class="swap-label">Low-GI swap</span><p>${escape(meal.swap)}</p></div>`
    : "";

  return `<section class="meal" id="${escape(meal.id)}" aria-labelledby="${escape(meal.id)}-title">
      <header class="meal-head">
        <span class="day-pill">${escape(meal.day)}</span>
        <h2 id="${escape(meal.id)}-title" class="meal-name">${escape(meal.name)}</h2>
        <p class="meal-desc">${escape(meal.description)}</p>
        <div class="meal-meta">
          <span class="meta-item"><span class="meta-label">Time</span><span class="meta-value">${escape(meal.time)}</span></span>
          <span class="meta-item"><span class="meta-label">GI</span><span class="meta-value gi-badge ${giClass(meal.gi)}">${escape(meal.gi)}</span></span>
          <span class="meta-item"><span class="meta-label">Serves</span><span class="meta-value">${escape(meal.serves)}</span></span>
        </div>
        <div class="tag-row">${tags}</div>
      </header>

      ${swap}

      <div class="meal-body">
        <section class="ingredients" aria-label="Ingredients">
          <h3>Ingredients</h3>
          <ul class="ing-list">${ingredients}</ul>
        </section>

        <section class="steps" aria-label="Method">
          <h3>Method</h3>
          <ol class="step-list">${steps}</ol>
        </section>
      </div>

      <section class="adaptations" aria-label="Adaptations for younger eaters">
        <h3>For the little ones</h3>
        <div class="adapt-grid">
          <div class="adapt-card adapt-toddler">
            <h4>Toddler (3 yrs)</h4>
            <p>${escape(meal.adaptations.toddler)}</p>
          </div>
          <div class="adapt-card adapt-baby">
            <h4>Baby (8 mo, weaning)</h4>
            <p>${escape(meal.adaptations.baby)}</p>
          </div>
        </div>
      </section>

      <a class="back-to-top" href="#top">↑ Back to top</a>
    </section>`;
}

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escape(data.plan.title)}</title>
  <meta name="description" content="${escape(data.plan.subtitle)}" />
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <a id="top"></a>
  <header class="hero">
    <div class="hero-inner">
      <p class="kicker">Treehouse Recipes</p>
      <h1>${escape(data.plan.title)}</h1>
      <p class="subtitle">${escape(data.plan.subtitle)}</p>
      <p class="notes"><strong>Note:</strong> ${escape(data.plan.notes)}</p>
    </div>
  </header>

  ${renderNav(data.meals)}

  <main class="meals">
    ${data.meals.map(renderMeal).join("\n")}
  </main>

  <footer class="site-footer">
    <p>Built from <code>meal-plan.json</code>. All GI values are approximate.</p>
  </footer>
</body>
</html>
`;

fs.writeFileSync(path.join(__dirname, "index.html"), html);
console.log(`Wrote index.html (${html.length} bytes, ${data.meals.length} recipes)`);
