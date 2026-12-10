import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

const reps = [
  [
    "Deprived of your routine, the satisfaction of self-care, and those uplifting endorphins, <strong>you feel like half the person you were before</strong>.",
    "Sans suivi régulier, la douleur s’installe, on évite de sourire, et <strong>on perd confiance au quotidien</strong>.",
  ],
  [
    "When you walk in the door of <strong>Centre Dentaire VITA</strong>,",
    "Dès votre arrivée au <strong>Centre Dentaire VITA</strong>,",
  ],
  [
    "Weeks or even <strong>months</strong> depressed on the couch. Going stir-crazy out of your mind and worst of all —",
    "Des semaines, voire des <strong>mois</strong>, à reporter le rendez-vous. À vivre avec la gêne, et pire encore —",
  ],
  [
    "Sign up for a <strong>Premium</strong> or <strong>Confort</strong> package,",
    "Choisissez une formule <strong>Premium</strong> ou <strong>Confort</strong>,",
  ],
  [
    "I affirm that I&#039;ve reviewed and accepted",
    "Je confirme avoir lu et accepté",
  ],
  [
    "I affirm that I've reviewed and accepted",
    "Je confirme avoir lu et accepté",
  ],
];

let n = 0;
for (const [a, b] of reps) {
  if (!h.includes(a)) {
    console.log("MISS", a.slice(0, 80));
    continue;
  }
  const c = h.split(a).length - 1;
  h = h.split(a).join(b);
  n += c;
  console.log("OK", c, a.slice(0, 50));
}

// email leftovers anywhere
h = h.replace(/info@musclerecovery\.com/gi, "contact@centredentairevita.com");
h = h.replace(/[a-z0-9._%+-]+@musclerecovery\.com/gi, "contact@centredentairevita.com");

fs.writeFileSync(p, h);
console.log("done", n);

const needles = [
  "Deprived",
  "When you walk",
  "Weeks or even",
  "Sign up for",
  "I affirm",
  "By checking",
  "musclerecovery.com",
  "info@",
  "endorphins",
  "stir-crazy",
  "I felt",
];
for (const s of needles) {
  let i = 0,
    c = 0;
  while ((i = h.indexOf(s, i)) >= 0) {
    c++;
    i++;
  }
  if (c) console.log("LEFT", c, s);
}
