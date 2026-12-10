import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

// Replace Cloudflare email protection blocks with plain VITA contact
h = h.replace(
  /<a([^>]*)href="\/cdn-cgi\/l\/email-protection#[^"]*"([^>]*)>[\s\S]*?<\/a>/gi,
  '<a$1href="mailto:contact@centredentairevita.com"$2>contact@centredentairevita.com</a>'
);

// Any leftover cf email spans
h = h.replace(
  /<span class="__cf_email__"[^>]*>[\s\S]*?<\/span>/gi,
  "contact@centredentairevita.com"
);

// Consent leftovers
h = h.replace(
  /Centre Dentaire VITA Conditions générales and Politique de confidentialité/g,
  "les Conditions générales et la Politique de confidentialité du Centre Dentaire VITA"
);
h = h.replace(
  /Reply to any messages with STOP[\s\S]{0,80}?(?:stop receiving messages\.|opt out\.)/gi,
  "Répondez STOP pour vous désinscrire."
);
h = h.replace(/ and /g, (m, offset) => {
  // only in consent-ish nearby - too broad; skip global
  return m;
});

// Fix "and" between legal links if still present
h = h.replace(
  /(Conditions générales)\s+and\s+(Politique)/g,
  "$1 et $2"
);

// Trim leftover English from Sara testimonial if still present
const i = h.indexOf("J’ai senti que");
if (i >= 0) {
  console.log("testimonial ctx:", JSON.stringify(h.slice(i, i + 280)));
}

fs.writeFileSync(p, h);
console.log("email/consent fixed");
console.log("cf left", (h.match(/cdn-cgi\/l\/email-protection/g) || []).length);
console.log("mailto vita", (h.match(/contact@centredentairevita\.com/g) || []).length);
