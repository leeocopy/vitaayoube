import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const p = path.join(path.dirname(fileURLToPath(import.meta.url)), "site", "index.html");
let h = fs.readFileSync(p, "utf8");

const more = [
  ["Cure Muscle Soreness & Improve Flexibility", "Un sourire sain, confident et éclatant"],
  ["Cure Muscle Soreness &amp; Improve Flexibility", "Un sourire sain, confident et éclatant"],
  ["Training injuries don’t just hurt", "Les problèmes dentaires ne font pas que mal"],
  ["Training injuries don't just hurt", "Les problèmes dentaires ne font pas que mal"],
  [
    "Deprived of your routine, the satisfaction of self-care, and those uplifting endorphins, you feel like half the person you were before",
    "Quand la douleur ou l’apparence du sourire vous gênent, cela affecte votre quotidien, votre alimentation et votre estime de soi",
  ],
  [
    "So we just go full-steam ahead, hoping an injury doesn’t happen … until it does. And you’re off your feet for weeks at a time.",
    "On continue comme ça, en espérant que « ça passera »… jusqu’au jour où la douleur impose un traitement plus long et plus coûteux.",
  ],
  [
    "So we just go full-steam ahead, hoping an injury doesn't happen … until it does. And you're off your feet for weeks at a time.",
    "On continue comme ça, en espérant que « ça passera »… jusqu’au jour où la douleur impose un traitement plus long et plus coûteux.",
  ],
  [
    "At worst, you could suffer a serious injury that requires as much as 6 months to recover from",
    "Au pire, une infection ou un problème avancé peut exiger des soins complexes et plusieurs séances",
  ],
  [
    "A doctor-developed full-body soins dentaires protocol designed to prevent injury and improve muscle performance — in as little as 60 minutes!",
    "Un centre dentaire moderne dédié à la prévention, l’esthétique et les soins complets — avec le Dr. Ayoub El Harradi.",
  ],
  [
    "When you walk in the door of Centre Dentaire VITA, it’s like a full training circuit … but for soins dentaires — a series of scientifically-proven therapies, one after the other, which compound upon each other to produce outsized results.",
    "Chez Centre Dentaire VITA, chaque visite s’inscrit dans un parcours clair : écoute, diagnostic précis, traitement adapté et conseils pour garder un sourire sain.",
  ],
  [
    "When you walk in the door of Centre Dentaire VITA , it’s like a full training circuit … but for soins dentaires — a series of scientifically-proven therapies, one after the other, which compound upon each other to produce outsized results.",
    "Chez Centre Dentaire VITA, chaque visite s’inscrit dans un parcours clair : écoute, diagnostic précis, traitement adapté et conseils pour garder un sourire sain.",
  ],
  [
    "I found that most regimens prescribed par PTs were woefully incomplete. Evidence-based treatments were out there but most PTs were either unaware of them or only had access to one or two of them. I created Centre Dentaire VITA to take a “kitchen sink” approach to exercise recovery and sports injury prevention — every proven technique for soins dentaires, available under one roof and within one hour.",
    "L’objectif est simple : des soins efficaces, un sourire durable, et une expérience patient soignée — de la première consultation jusqu’au suivi.",
  ],
  [
    "I found that most regimens prescribed by PTs were woefully incomplete. Evidence-based treatments were out there but most PTs were either unaware of them or only had access to one or two of them. I created Centre Dentaire VITA to take a “kitchen sink” approach to exercise recovery and sports injury prevention — every proven technique for soins dentaires, available under one roof and within one hour.",
    "L’objectif est simple : des soins efficaces, un sourire durable, et une expérience patient soignée — de la première consultation jusqu’au suivi.",
  ],
  [
    "This isn’t just theory either. The results speak for themselves.",
    "Des résultats concrets, et des sourires qui le confirment.",
  ],
  [
    "This isn't just theory either. The results speak for themselves.",
    "Des résultats concrets, et des sourires qui le confirment.",
  ],
  [
    "I have been feeling a constant achy feeling in my legs after my workouts that did not seem to go away for months until I tried a soins dentaires session and I felt like I was walking on clouds. My legs never felt better. I felt that I would run for longer and was able to squat more weight during my workout. This is an amazing concept! Thank you for creating this, I’m very pleased and highly recommend it to anyone who works out especially if you do a lot of HIIT workouts like me!",
    "J’avais peur du dentiste depuis longtemps. Au Centre Dentaire VITA, le Dr. Ayoub m’a rassurée et a traité mon problème sans douleur. Mon sourire n’a jamais été aussi beau — je recommande à 100 % !",
  ],
  [
    "If you sign up for a All Star or Gym Rat package, we’ll throw in a ONE-DAY PASS for the entire “ Spartan ” suite of services so you can try all we have to offer.",
    "Un premier rendez-vous pour évaluer vos besoins, répondre à vos questions et construire un plan de soins adapté à votre sourire.",
  ],
  [
    "Weeks or even months depressed on the couch. Going stir-crazy out of your mind and worst of all — losing those hard-won gains. Don’t wait one more day. A single day can make all the difference.",
    "Ne laissez pas la douleur ou la gêne s’installer. Un seul rendez-vous peut tout changer pour votre confort et votre sourire.",
  ],
  [
    "Sign up for a All Star or Gym Rat package, claim your FREE “ Spartan ” Day Pass!",
    "Réservez votre consultation avec le Dr. Ayoub El Harradi",
  ],
  [
    "I affirm that I've reviewed and accepted Centre Dentaire VITA Conditions générales and Politique de confidentialité .",
    "J’accepte les conditions du Centre Dentaire VITA et la politique de confidentialité.",
  ],
  [
    "By checking this box, I agree to receive communications, including emails, and text messages from Centre Dentaire VITA regarding announcements and company updates. Reply to any messages with STOP at any time to unsubscribe.",
    "J’accepte de recevoir des informations du Centre Dentaire VITA concernant mes rendez-vous et les actualités du cabinet.",
  ],
  ["info@musclerecovery.com", "Instagram @dr.ayoub_el_harradi"],
  ["info@centredentairevita.com", "Instagram @dr.ayoub_el_harradi"],
  ["$29", "—"],
  ["$49", "—"],
  ["$79", "—"],
];

more.sort((a, b) => b[0].length - a[0].length);
for (const [a, b] of more) h = h.split(a).join(b);

// Catch remaining English fragments with regex soft replacements
const soft = [
  [/muscle performance/gi, "santé dentaire"],
  [/full[- ]body/gi, "complet"],
  [/workout/gi, "quotidien"],
  [/gym injury/gi, "urgence dentaire"],
  [/sports injury/gi, "problème dentaire"],
  [/athlete/gi, "patient"],
];
for (const [re, to] of soft) h = h.replace(re, to);

fs.writeFileSync(p, h);

const leftovers = [
  "Cure Muscle",
  "Training injuries",
  "full-steam",
  "6 months to recover",
  "doctor-developed",
  "training circuit",
  "woefully incomplete",
  "just theory",
  "achy feeling",
  "All Star",
  "Spartan",
  "hard-won gains",
  "musclerecovery",
];
for (const s of leftovers) {
  const n = (h.match(new RegExp(s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "gi")) || []).length;
  if (n) console.log("left", s, n);
}
console.log("pass2 done");
