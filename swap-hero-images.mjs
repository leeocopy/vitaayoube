import fs from "fs";

const htmlPath = "site/index.html";
let html = fs.readFileSync(htmlPath, "utf8");

const map = [
  ["training-impact-image", "/brand/vita-smile.jpg"],
  ["problem-duration-image", "/brand/vita-clinic.jpg"],
  ["statement-image", "/brand/vita-treatment-1.jpg"],
  ["solomon-photo", "/brand/vita-doctor.jpg"],
  ["doctorat-image", "/brand/vita-doctor.jpg"],
  ["motivation-image", "/brand/vita-hero.jpg"],
  ["photo-lauren-g", "/brand/vita-smile.jpg"],
  ["form-image-plan-all-star", "/brand/vita-clinic.jpg"],
  ["form-image-plan-gym-rat", "/brand/vita-treatment-1.jpg"],
  ["form-image-plan-spartan", "/brand/vita-smile.jpg"],
  ["complet-percussion-massage", "/brand/vita-treatment-1.jpg"],
  ["complet-stretching", "/brand/vita-smile.jpg"],
  ["complet-red-light-therapy", "/brand/vita-clinic.jpg"],
  ["complet-compression", "/brand/vita-hero.jpg"],
  ["electric-muscle-stimulation", "/brand/vita-treatment-1.jpg"],
  ["heat-and-vibration-therapy", "/brand/vita-clinic.jpg"],
];

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

let n = 0;
for (const [stem, neu] of map) {
  const re = new RegExp(
    `/assets/musclerecovery-com/app/uploads/[^"' )\\s]*${escapeRe(stem)}[^"' )\\s]*`,
    "gi"
  );
  const hits = html.match(re);
  if (!hits?.length) {
    console.log("skip", stem);
    continue;
  }
  html = html.replace(re, neu);
  console.log("swap", stem, hits.length, "->", neu);
  n += hits.length;
}

fs.writeFileSync(htmlPath, html);
console.log("total", n);
