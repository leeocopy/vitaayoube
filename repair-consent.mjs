import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

// Show damage around consent2
const j = h.indexOf("Répondez STOP pour vous désinscrire");
console.log("DAMAGED:", JSON.stringify(h.slice(j, j + 500)));

// Repair: from STOP sentence through the next real label/error structure
// Expected pattern after consent text should be </label> then error-message div
const bad = h.match(
  /Répondez STOP pour vous désinscrire\.[\s\S]{0,300}?data-ui-state="hidden">/
);
console.log("bad match?", !!bad, bad && JSON.stringify(bad[0].slice(0, 200)));

if (bad) {
  h = h.replace(
    bad[0],
    `Répondez STOP pour vous désinscrire.</label></div></div><div class="error-message text-12 text-accent mt-3 pl-10 data-[ui-state=hidden]:hidden data-[ui-state=visible]:flex items-center" data-ui-state="hidden">`
  );
}

// Fix </a> and <a> between legal links
h = h.replace(/<\/a>\s+and\s+<a/g, "</a> et <a");

// Soften link text
h = h.replace(
  />Centre Dentaire VITA Conditions générales</g,
  ">Conditions générales<"
);

fs.writeFileSync(p, h);

const j2 = h.indexOf("Répondez STOP pour vous désinscrire");
console.log("FIXED:", JSON.stringify(h.slice(j2, j2 + 350)));
const i = h.indexOf("Je confirme avoir lu");
console.log("CONSENT1:", JSON.stringify(h.slice(i, i + 400)));
console.log("broken class fragment left?", h.includes("désinscrire.12 text-accent"));
