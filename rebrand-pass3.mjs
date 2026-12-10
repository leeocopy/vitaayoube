import fs from "fs";
import path from "path";

const ROOT = path.resolve("site");

const exact = [
  [
    "Cure Muscle Soreness<br>& Improve Flexibility",
    "Soins dentaires modernes<br>& Sourire éclatant",
  ],
  [
    "Training injuries <strong>don\u2019t just hurt</strong>",
    "Les problèmes dentaires <strong>ne s\u2019arrêtent pas à la douleur</strong>",
  ],
  [
    "So we just go full-steam ahead, hoping an injury doesn\u2019t happen \u2026 until it does. And you\u2019re off your feet for <strong>weeks at a time</strong>.",
    "Alors on attend, en espérant que ça passe \u2026 jusqu\u2019au jour où la douleur devient trop forte. Et là, c\u2019est <strong>des semaines de gêne</strong>.",
  ],
  [
    "A doctor-developed complet soins dentaires protocol designed to prevent injury and improve santé dentaire \u2014 <strong>in as little as 60 minutes!</strong>",
    "Un protocole de soins dentaires conçu par le <strong>Dr. Ayoub El Harradi</strong> pour prévenir les problèmes et améliorer votre santé bucco-dentaire \u2014 <strong>dès la première visite !</strong>",
  ],
  [
    "it\u2019s like a full training circuit \u2026 but for soins dentaires \u2014\u00a0a series of scientifically-proven therapies, one after the other, which compound upon each other to produce outsized results.",
    "c\u2019est un parcours complet de soins dentaires \u2014 une série de traitements modernes, l\u2019un après l\u2019autre, qui agissent ensemble pour protéger et embellir votre sourire.",
  ],
  [
    "but most regimens prescribed par PTs were woefully incomplete. Evidence-based treatments were out there but most PTs were either unaware of them or only had access to one or two of them.",
    "mais beaucoup de parcours de soins restaient incomplets. Des traitements modernes existaient, mais peu de patients y avaient réellement accès.",
  ],
  [
    "This isn\u2019t just theory either.<br>The results speak for themselves.",
    "Ce n\u2019est pas que de la théorie.<br>Les résultats parlent d\u2019eux-mêmes.",
  ],
  [
    "I have been feeling a constant achy feeling in my legs after my quotidiens that did not seem to go away for months until <strong>I tried a soins dentaires session and I felt like I was walking on clouds. My legs never felt better.",
    "J\u2019avais une sensibilité constante après mes repas qui ne partait pas depuis des mois jusqu\u2019à ce que <strong>j\u2019essaie une séance au Centre Dentaire VITA. Mon sourire n\u2019avait jamais été aussi beau.",
  ],
  [
    "If you sign up for a <strong>All Star</strong> or <strong>Gym Rat</strong> package, we\u2019ll throw in a ONE-DAY PASS for the entire \u201c<strong>Spartan</strong>\u201d suite of services so you can try all we have to offer.",
    "Si vous choisissez une formule <strong>Premium</strong> ou <strong>Confort</strong>, nous offrons un bilan complet avec l\u2019ensemble des soins du parcours <strong>VITA</strong>.",
  ],
  [
    "losing those hard-won gains. Don\u2019t wait one more day. A single day can make all the difference.",
    "risquer votre sourire. N\u2019attendez pas un jour de plus. Une seule visite peut tout changer.",
  ],
  ["info@musclerecovery.com", "contact@centredentairevita.com"],
  ["musclerecovery.com", "centredentairevita.com"],
  ["claim your FREE \u201c<strong>Spartan</strong>\u201d Day Pass!", "réservez votre <strong>bilan VITA</strong> offert !"],
  ["All Star", "Premium"],
  ["Gym Rat", "Confort"],
  ["Spartan", "VITA"],
  ["ONE-DAY PASS", "bilan offert"],
  ["Day Pass", "Bilan"],
  ["Muscle Recovery", "Centre Dentaire VITA"],
];

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (/\.(html|js|json|txt|xml)$/i.test(ent.name)) out.push(p);
  }
  return out;
}

let files = 0;
let hits = 0;
for (const file of walk(ROOT)) {
  let html = fs.readFileSync(file, "utf8");
  const before = html;
  for (const [a, b] of exact) {
    if (!html.includes(a)) continue;
    const c = html.split(a).length - 1;
    html = html.split(a).join(b);
    hits += c;
  }
  html = html.replace(
    /I consent to receive emails? from[\s\S]{0,140}?\./gi,
    "J\u2019accepte de recevoir des emails du Centre Dentaire VITA."
  );
  if (html !== before) {
    fs.writeFileSync(file, html);
    files++;
    console.log("updated", path.relative(ROOT, file));
  }
}
console.log("files", files, "hits", hits);
