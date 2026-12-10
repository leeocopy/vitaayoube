import fs from "fs";
const h = fs.readFileSync("site/index.html", "utf8");
const needles = [
  "Deprived",
  "When you walk",
  "Weeks or even",
  "Sign up for",
  "I affirm",
  "By checking",
  "info@",
  "endorphins",
  "stir-crazy",
  "mailto:",
];
for (const s of needles) {
  const i = h.indexOf(s);
  if (i < 0) {
    console.log("MISSING", s);
    continue;
  }
  console.log("\n===", s, "===");
  console.log(
    JSON.stringify(h.slice(Math.max(0, i - 30), i + 220))
  );
}
