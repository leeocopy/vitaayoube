import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

const i = h.indexOf("Je confirme avoir lu");
console.log("consent1:", JSON.stringify(h.slice(i, i + 350)));
const j = h.indexOf("En cochant cette case");
console.log("consent2:", JSON.stringify(h.slice(j, j + 450)));

// Clean consent 2 leftover English stump
h = h.replace(
  /Répondez STOP pour vous désinscrire\.r replying HELP\.[\s\S]{0,120}/gi,
  "Répondez STOP pour vous désinscrire."
);
h = h.replace(
  /Répondez STOP pour vous désinscrire\.[\s\S]{0,5}replying HELP[\s\S]{0,120}/gi,
  "Répondez STOP pour vous désinscrire."
);
h = h.replace(/r replying HELP\.[\s\S]{0,100}/gi, "");
h = h.replace(/replying HELP[\s\S]{0,100}/gi, "");

// Fix "and" between legal docs in consent label text nodes
h = h.replace(
  /(accepté\s+)([\s\S]{0,40}?)Conditions générales(\s+)and(\s+)([\s\S]{0,40}?)Politique de confidentialité/gi,
  "$1les $2Conditions générales$3et$4la $5Politique de confidentialité"
);

// Simpler: any "Conditions générales and Politique"
h = h.replace(/Conditions générales(\s+)and(\s+)Politique/g, "Conditions générales$1et$2Politique");

fs.writeFileSync(p, h);

const i2 = h.indexOf("Je confirme avoir lu");
console.log("AFTER1:", JSON.stringify(h.slice(i2, i2 + 350)));
const j2 = h.indexOf("En cochant cette case");
console.log("AFTER2:", JSON.stringify(h.slice(j2, j2 + 350)));
console.log("HELP left", /HELP|replying/i.test(h));
console.log("and Politique left", /and Politique/.test(h));
