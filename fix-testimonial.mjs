import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

const start = h.indexOf("J’ai senti que");
if (start < 0) {
  console.log("no start");
  process.exit(0);
}
// find end of this paragraph/testimonial chunk - look for closing tags after English
const slice = h.slice(start, start + 600);
console.log("SLICE", JSON.stringify(slice));

const old =
  "J’ai senti que I would run for longer and was able to squat <strong>more weight</strong> during my quotidien. <strong>This is an amazing concept!</strong> Thank you for creating this, I’m very pleased and highly recommend it to anyone who works out especially if you do a lot of H";

// find the full remainder until </p> or similar
const from = h.indexOf("J’ai senti que I would");
if (from < 0) {
  // try alternate apostrophe
  console.log("alt search");
}
const endP = h.indexOf("</", from > 0 ? from : start);
const chunk = h.slice(start, endP + 20);
console.log("CHUNK END", JSON.stringify(chunk.slice(-80)));

// Replace from "J’ai senti que" through end of sentence before next structural tag
h = h.replace(
  /J’ai senti que[\s\S]*?(?:highly recommend[\s\S]*?(?:HIIT|workout)[\s\S]*?\.)/i,
  "J’ai senti que mon sourire avait retrouvé toute sa fraîcheur. <strong>Une expérience vraiment rassurante !</strong> Merci au Dr. Ayoub El Harradi, je recommande vivement le Centre Dentaire VITA."
);

// Fallback exact if regex fails
if (h.includes("I would run for longer")) {
  const a = h.indexOf("J’ai senti que I would");
  const b = h.indexOf(".", h.indexOf("especially if you do a lot of", a)) + 1;
  console.log("manual range", a, b, JSON.stringify(h.slice(a, b)));
  h = h.slice(0, a) +
    "J’ai senti que mon sourire avait retrouvé toute sa fraîcheur. <strong>Une expérience vraiment rassurante !</strong> Merci au Dr. Ayoub El Harradi, je recommande vivement le Centre Dentaire VITA." +
    h.slice(b);
}

// Also fix remaining STOP English if any
h = h.replace(
  /Reply to any messages with STOP at any time to stop re[\s\S]{0,40}/gi,
  "Répondez STOP pour vous désinscrire."
);

fs.writeFileSync(p, h);
console.log("left run for", h.includes("I would run"));
console.log("left Reply", /Reply to any/i.test(h));
console.log("left and Politique", /and Politique/.test(h));
