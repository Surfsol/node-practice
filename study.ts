import { concepts, type Concept } from "./concepts";
import { questionsFor, type Question } from "./questions";

const app = document.querySelector("#app");
if (!app) {
  throw new Error("Missing #app");
}

let index = 0;
let showApproach = false;

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function listItem(concept: Concept, i: number): string {
  const current = i === index ? ' aria-current="true"' : "";
  return `<button type="button" data-index="${i}"${current}>${escapeHtml(concept.name)}<small>${escapeHtml(concept.phase)}</small></button>`;
}

function sampleBlock(question: Question): string {
  return `
    <h3>Sample</h3>
    <p class="tag">Input</p>
    <pre>${escapeHtml(question.sample.input)}</pre>
    <p class="tag">Output</p>
    <pre>${escapeHtml(question.sample.output)}</pre>
  `;
}

function approachBlock(concept: Concept): string {
  if (!showApproach) {
    return `<button type="button" class="reveal" data-action="reveal">Show how and traps</button>`;
  }
  const how = concept.how.map((step) => `<li>${escapeHtml(step)}</li>`).join("");
  const traps = concept.traps.map((trap) => `<li>${escapeHtml(trap)}</li>`).join("");
  return `
    <div class="extra">
      <h3>How to think about it</h3>
      <ol>${how}</ol>
      <h3>Traps</h3>
      <ul>${traps}</ul>
    </div>
  `;
}

function questionBlock(question: Question | undefined): string {
  if (!question) {
    return `<p>No question is linked to this concept.</p>`;
  }
  const cases = question.thinkAbout.map((item) => `<li>${escapeHtml(item)}</li>`).join("");
  return `
    <section class="question block">
      <div class="question-title">
        <h3>${escapeHtml(question.title)}</h3>
        <span class="tag">${escapeHtml(question.difficulty)}</span>
      </div>
      <p class="prompt">${escapeHtml(question.prompt)}</p>
      <h3>Signature</h3>
      <pre>${escapeHtml(question.signature)}</pre>
      ${sampleBlock(question)}
      <h3>Think about</h3>
      <ul>${cases}</ul>
    </section>
  `;
}

function render(): void {
  const concept = concepts[index];
  const question = questionsFor(concept.id);
  const atStart = index === 0;
  const atEnd = index === concepts.length - 1;

  app.innerHTML = `
    <nav class="nav">
      <h1>Concepts</h1>
      <div class="nav-list">
        ${concepts.map(listItem).join("")}
      </div>
    </nav>
    <main class="main">
      <p class="kicker">${escapeHtml(concept.phase)} · ${index + 1} of ${concepts.length}</p>
      <h2>${escapeHtml(concept.name)}</h2>
      <p class="when">${escapeHtml(concept.when)}</p>
      <section class="block">
        <h3>What it is</h3>
        <p>${escapeHtml(concept.what)}</p>
      </section>
      <section class="example block">
        <h3>Example</h3>
        <p>${escapeHtml(concept.example)}</p>
      </section>
      ${questionBlock(question)}
      <div class="actions">
        <button type="button" data-action="prev" ${atStart ? "disabled" : ""}>Previous</button>
        <button type="button" data-action="next" ${atEnd ? "disabled" : ""}>Next</button>
        ${approachBlock(concept)}
      </div>
    </main>
  `;
}

app.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLElement)) {
    return;
  }
  const button = target.closest("button");
  if (!(button instanceof HTMLButtonElement)) {
    return;
  }
  const nextIndex = button.dataset.index;
  if (nextIndex !== undefined) {
    index = Number(nextIndex);
    showApproach = false;
    render();
    return;
  }
  if (button.dataset.action === "prev" && index > 0) {
    index -= 1;
    showApproach = false;
    render();
  }
  if (button.dataset.action === "next" && index < concepts.length - 1) {
    index += 1;
    showApproach = false;
    render();
  }
  if (button.dataset.action === "reveal") {
    showApproach = true;
    render();
  }
});

render();
