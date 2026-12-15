(() => {
  const panel = document.querySelector(".guide-ask");
  if (!panel) return;

  const form = panel.querySelector("form");
  const question = form.querySelector("input");
  const result = panel.querySelector(".guide-ask-result");
  const base = new URL("./", document.baseURI);
  const roadmap = "engineering-roadmap/03-the-ai-impact/";
  const answers = [
    {
      matches: (q) => /\b(ai agents?|agentic ai|runbooks?|incident triage)\b/.test(q) && /\b(api[ -]?keys?|offline|labs?|exercises?)\b/.test(q),
      text: "Yes. The offline incident triage lab uses synthetic alerts and simulated tools. You can draft an update, approve or reject it, and test what happens if you submit it twice.",
      link: ["Start the offline agent lab", roadmap + "agentic-ai-in-practice/#start-with-the-offline-lab"],
    },
    {
      matches: (q) => /\b(cse|computer science|computing)\b/.test(q) && /\b(electronics|electrical|ece|eee)\b/.test(q),
      text: "Compare the subjects and projects you would actually do. Start with the first two years of each programme, then look at electives, labs, and what students have built.",
      link: ["Compare actual degrees", "choose-your-branch/compare-degrees/"],
    },
    {
      matches: (q) => /\b(coding|programming|code)\b/.test(q) && /\b(free|cost|pay|copilot|cursor|tools?|agents?)\b/.test(q),
      text: "Start with one tool you can access. The comparison lists free options and a small exercise where you review an agent’s change and run the test yourself.",
      link: ["Compare AI coding tools", roadmap + "ai-coding-agents/#choose-a-tool-for-your-first-exercise"],
    },
    {
      matches: (q) => /\bpython\b/.test(q) && /\b(labs?|practice|exercises?|projects?)\b/.test(q),
      text: "Try the Canteen starter. Use Python and SQLite to check sample orders, spot invalid rows, and explain the totals.",
      link: ["Start the Python pipeline lab", "engineering-roadmap/data-engineering/python-pipeline-lab/"],
    },
    {
      matches: (q) => /\bquant(?:um|am)\b/.test(q) && /\b(physics|maths?|mathematics|start|begin|need|prerequisites?)\b/.test(q),
      text: "Start with vectors, probability, and a little Python. You can run a one-qubit simulation without first taking a quantum physics course. Physics matters more as you move toward hardware.",
      link: ["See the quantum computing prerequisites", roadmap + "quantum-computing/#what-maths-and-physics-do-i-need"],
    },
  ];
  const stopWords = new Set("a an and are as at be can could do does for from give how i in is it me my of on or should the to use want what when where which who why will with would you your".split(" "));
  let searchIndex;
  let request = 0;

  function terms(text) {
    return (text.toLowerCase().match(/[a-z0-9]+/g) || []).filter((word) => !stopWords.has(word));
  }

  function paragraph(text) {
    const element = document.createElement("p");
    element.textContent = text;
    result.append(element);
  }

  function link(label, path) {
    const element = document.createElement("a");
    element.textContent = label;
    element.href = new URL(path, base);
    return element;
  }

  function getIndex() {
    if (!searchIndex) {
      searchIndex = fetch(new URL("search.json", base)).then(async (response) => {
        if (!response.ok) throw new Error("Search index is unavailable");
        const { items } = await response.json();
        const template = document.createElement("template");
        return items.filter((item) => item.location && !item.location.startsWith("#")).map((item) => {
          template.innerHTML = item.text || "";
          const preview = template.content.textContent.replace(/\s+/g, " ").trim();
          return {
            ...item,
            preview,
            headings: new Set(terms([item.title, ...(item.path || [])].join(" "))),
            content: new Set(terms(preview)),
          };
        });
      }).catch((error) => {
        searchIndex = undefined;
        throw error;
      });
    }
    return searchIndex;
  }

  function showMatches(entries, query) {
    const words = [...new Set(terms(query))];
    const minimum = Math.min(2, words.length);
    const ranked = entries.map((entry) => {
      const titleHits = words.filter((word) => entry.headings.has(word)).length;
      const bodyHits = words.filter((word) => !entry.headings.has(word) && entry.content.has(word)).length;
      return { entry, score: titleHits * 4 + bodyHits, hits: titleHits + bodyHits };
    }).filter(({ score, hits }) => score > 0 && hits >= minimum)
      .sort((a, b) => b.score - a.score);

    const seen = new Set();
    const matches = ranked.filter(({ entry }) => {
      const page = entry.location.split("#")[0];
      if (seen.has(page)) return false;
      seen.add(page);
      return true;
    }).slice(0, 3);

    if (!matches.length) {
      paragraph("No matching pages. Try a shorter question or browse the guide.");
      const help = document.createElement("p");
      help.append(link("Browse the college roadmap", "engineering-roadmap/"), " · ", link("Suggest a topic", "feedback/"));
      result.append(help);
      return;
    }

    paragraph("Matching pages");
    const list = document.createElement("ul");
    for (const { entry } of matches) {
      const item = document.createElement("li");
      const title = entry.path?.at(-1);
      const label = title && title !== entry.title ? title + " — " + entry.title : entry.title;
      item.append(link(label, entry.location));
      if (entry.preview) {
        const preview = document.createElement("p");
        preview.textContent = entry.preview.length > 160 ? entry.preview.slice(0, 157).trimEnd() + "…" : entry.preview;
        item.append(preview);
      }
      list.append(item);
    }
    result.append(list);
  }

  async function ask(event) {
    event.preventDefault();
    const query = question.value.trim();
    if (!query) {
      question.focus();
      return;
    }
    const current = ++request;
    result.replaceChildren();
    const answer = answers.find(({ matches }) => matches(query.toLowerCase()));
    if (answer) {
      paragraph("From the Engineering Guide");
      paragraph(answer.text);
      result.append(link(...answer.link));
      return;
    }

    paragraph("Searching the guide…");
    try {
      const entries = await getIndex();
      if (current !== request) return;
      result.replaceChildren();
      showMatches(entries, query);
    } catch {
      if (current !== request) return;
      result.replaceChildren();
      paragraph("The search index couldn’t load. Try again or use the site search.");
    }
  }

  form.addEventListener("submit", ask);
  for (const button of form.querySelectorAll("[data-prompt]")) {
    button.addEventListener("click", () => {
      question.value = button.textContent.trim();
      form.requestSubmit();
    });
  }

  form.hidden = false;
})();
