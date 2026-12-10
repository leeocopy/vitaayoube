import fs from "fs";

const p = "site/index.html";
let h = fs.readFileSync(p, "utf8");

// Restore broken slide boundary after Sara testimonial
const broken =
  "le Centre Dentaire VITA.25] !h-auto\"><div class=\"relative flex flex-col bg-[#CAEEAA] text-[#1C3208]";
const fixed =
  'le Centre Dentaire VITA.</p></div></div></div><div class="group swiper-slide first:pl-5 last:pr-5 md:first:pl-4 md:last:pr-5 px-2 md:px-4 md:aspect-[1/1.25] !h-auto"><div class="relative flex flex-col bg-[#CAEEAA] text-[#1C3208]';

if (!h.includes(broken)) {
  console.log("broken pattern not found — searching alt");
  const i = h.indexOf("VITA.25]");
  console.log(JSON.stringify(h.slice(i - 40, i + 120)));
} else {
  h = h.split(broken).join(fixed);
  console.log("restored swiper slide boundary");
}

// Remap pastel card colors → VITA soft teal / cyan
const colorMap = [
  ["bg-[#FADCDC]", "bg-[#D6F3FC]"], // pink → soft cyan
  ["text-[#350707]", "text-[#0B4151]"],
  ["bg-[#CAEEAA]", "bg-[#C8E8EF]"], // lime → soft teal
  ["text-[#1C3208]", "text-[#0B4151]"],
  ["bg-[#FFE8C8]", "bg-[#E5F7FC]"],
  ["bg-[#E8D5F5]", "bg-[#D6F3FC]"],
  ["bg-[#D4E8FF]", "bg-[#D6F3FC]"],
];

for (const [a, b] of colorMap) {
  const c = h.split(a).length - 1;
  if (c) {
    h = h.split(a).join(b);
    console.log("color", a, "->", b, "x", c);
  }
}

// List remaining arbitrary hex backgrounds/texts
const hexes = [
  ...new Set(
    (h.match(/bg-\[#[A-Fa-f0-9]{3,8}\]|text-\[#[A-Fa-f0-9]{3,8}\]|from-\[#[A-Fa-f0-9]{3,8}\]|to-\[#[A-Fa-f0-9]{3,8}\]|border-\[#[A-Fa-f0-9]{3,8}\]/g) || [])
  ),
];
console.log("remaining hex utilities:\n" + hexes.join("\n"));

fs.writeFileSync(p, h);
console.log("left VITA.25?", h.includes("VITA.25]"));
