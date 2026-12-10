import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const htmlPath = path.join(ROOT, "site", "index.html");
let html = fs.readFileSync(htmlPath, "utf8");

const pairs = [
  // Meta / titles
  [
    "Muscle Recovery Protocol | Prevent Injury &amp; Improve Performance",
    "Centre Dentaire VITA | Dr. Ayoub El Harradi",
  ],
  [
    "Muscle Recovery Protocol | Prevent Injury & Improve Performance",
    "Centre Dentaire VITA | Dr. Ayoub El Harradi",
  ],
  [
    "Fast and effective muscle recovery protocol in as little as 60 minutes. Doctor developed, athlete approved. Find out more now.",
    "Centre Dentaire VITA — soins dentaires modernes avec le Dr. Ayoub El Harradi. Sourire sain, confiance retrouvée.",
  ],
  ["Muscle Recovery", "Centre Dentaire VITA"],
  ["muscle recovery", "soins dentaires"],
  ["Muscle recovery", "Soins dentaires"],

  // Nav-ish labels that appear as text
  ["Our Approach", "Notre approche"],
  ["Pricing", "Tarifs"],
  ["Testimonials", "Témoignages"],
  ["Contacts", "Contact"],
  ["About", "À propos"],
  ["Information", "Informations"],
  ["Privacy Policy", "Politique de confidentialité"],
  ["Terms and Conditions", "Conditions générales"],

  // Hero
  ["Cure Muscle Soreness &amp; Improve Flexibility", "Un sourire sain, confident et éclatant"],
  ["Cure Muscle Soreness & Improve Flexibility", "Un sourire sain, confident et éclatant"],
  ["In as little as 60 minutes!", "Des soins dentaires d’excellence, pour toute la famille"],

  // Problem section
  ["Training injuries don’t just hurt", "Les problèmes dentaires ne font pas que mal"],
  [
    "They have a serious impact on your physical and emotional well-being",
    "Ils impactent votre confort, votre santé et votre confiance au quotidien",
  ],
  [
    "“Sidelined athletes experience a range of responses often associated with grief, like sadness, anger, confusion, decreased self-esteem and denial — as well as physical symptoms like fatigue, insomnia and loss of appetite.”",
    "« Une dentition négligée peut provoquer douleur, infections, mauvaise haleine et une perte de confiance — sans parler des complications plus graves à long terme. »",
  ],
  ["Any serious pro or recreational athlete knows", "Chaque patient mérite un suivi dentaire sérieux"],
  [
    "how frustrating it is to be hindered by muscle pain or sidelined by injury",
    "parce qu’attendre trop longtemps transforme un petit souci en gros traitement",
  ],
  [
    "Deprived of your routine, the satisfaction of self-care, and those uplifting endorphins, you feel like half the person you were before",
    "Quand la douleur ou l’apparence du sourire vous gênent, cela affecte votre quotidien, votre alimentation et votre estime de soi",
  ],
  [
    "But our lives get so busy, we can barely squeeze in the time to train… let alone consult specialists and build a recovery routine.",
    "Et avec un emploi du temps chargé, on reporte souvent le rendez-vous chez le dentiste… jusqu’à ce que ça devienne urgent.",
  ],
  [
    "So we just go full-steam ahead, hoping an injury doesn’t happen … until it does. And you’re off your feet for weeks at a time.",
    "On continue comme ça, en espérant que « ça passera »… jusqu’au jour où la douleur impose un traitement plus long et plus coûteux.",
  ],
  [
    "At worst, you could suffer a serious injury that requires as much as 6 months to recover from",
    "Au pire, une infection ou un problème avancé peut exiger des soins complexes et plusieurs séances",
  ],
  [
    "Six months on the bench, getting flabby and depressed, falling behind on your goals while the world turns and time passes you by.",
    "Des semaines de gêne, des repas difficiles, un sourire que l’on cache — alors qu’un contrôle régulier aurait tout simplifié.",
  ],
  ["That’s why we created", "C’est pourquoi nous avons créé"],
  ["🚀 That’s why we created", "🦷 C’est pourquoi nous avons créé"],

  [
    "A doctor-developed full-body muscle recovery protocol designed to prevent injury and improve muscle performance — in as little as 60 minutes!",
    "Un centre dentaire moderne dédié à la prévention, l’esthétique et les soins complets — avec le Dr. Ayoub El Harradi.",
  ],

  [
    "Look at it this way… which is the better chest day?",
    "Voyez les choses ainsi… qu’est-ce qui construit un vrai beau sourire ?",
  ],
  [
    "Which of these days will contribute more to your overall chest strength?",
    "Qu’est-ce qui protège vraiment votre santé bucco-dentaire sur le long terme ?",
  ],
  [
    "One where you show up and just do incline dumbbell presses? Or where you do a full training circuit — flies, flat bench press, dips, and the chest press machine? The more angles you hit, the more impressive the gains.",
    "Un simple détartrage isolé ? Ou un parcours complet : diagnostic, prévention, esthétique et suivi personnalisé ? Plus l’approche est globale, plus le résultat est durable.",
  ],
  [
    "When you walk in the door of Centre Dentaire VITA, it’s like a full training circuit … but for muscle recovery — a series of scientifically-proven therapies, one after the other, which compound upon each other to produce outsized results.",
    "Chez Centre Dentaire VITA, chaque visite s’inscrit dans un parcours clair : écoute, diagnostic précis, traitement adapté et conseils pour garder un sourire sain.",
  ],
  [
    "When you walk in the door of Muscle Recovery, it’s like a full training circuit … but for muscle recovery — a series of scientifically-proven therapies, one after the other, which compound upon each other to produce outsized results.",
    "Chez Centre Dentaire VITA, chaque visite s’inscrit dans un parcours clair : écoute, diagnostic précis, traitement adapté et conseils pour garder un sourire sain.",
  ],

  // What's included
  ["What’s Included", "Nos soins"],
  ["What's Included", "Nos soins"],
  ["In the Doctor-Designed Muscle Recovery protocol", "Proposés au Centre Dentaire VITA"],
  ["In the Doctor-Designed Centre Dentaire VITA protocol", "Proposés au Centre Dentaire VITA"],

  ["Full-Body Percussion Massage", "Détartrage &amp; hygiène dentaire"],
  [
    "Endorsed by the NFL, NBA, UFC, MLB, and countless other sports conferences, compression massage uses a handheld massage device to increase blood flow and loosen the muscles and fascia far more effectively than manual massage, increasing range-of-motion and flexibility while decreasing muscle stiffness and soreness.",
    "Un nettoyage professionnel pour éliminer tartre et plaque, prévenir les gingivites et retrouver une fraîcheur immédiate — la base d’un sourire en bonne santé.",
  ],

  ["Full Body Stretching", "Blanchiment dentaire"],
  [
    "Everybody knows stretching prevents injury but nearly no one does it correctly, or does it enough. We take you through a focused regimen of stretches, tailored to your fitness goals to improve muscle elasticity and prevent the kind of injuries that require surgeries and months of recovery.",
    "Éclaircissez votre sourire en toute sécurité grâce à des protocoles de blanchiment adaptés, pour un résultat naturel et harmonieux.",
  ],

  ["Full Body Red &amp; Infrared Light Therapy", "Soins esthétiques du sourire"],
  ["Full Body Red & Infrared Light Therapy", "Soins esthétiques du sourire"],
  [
    "It sounds incredible but the healing restorative power of light in the red and infrared wavelengths — which penetrates harmlessly through the skin and into the deep tissue — has scientists scratching their heads with the mountain of evidence stacking up in its favor. In short — exposure to red light has proven healing properties. Centre Dentaire VITA offers full-body red light baths to accelerate tissue healing from head to toe.",
    "Facettes, composite esthétique et corrections du sourire pour sublimer votre dentition avec précision et naturel, selon vos objectifs.",
  ],
  [
    "It sounds incredible but the healing restorative power of light in the red and infrared wavelengths — which penetrates harmlessly through the skin and into the deep tissue — has scientists scratching their heads with the mountain of evidence stacking up in its favor. In short — exposure to red light has proven healing properties. Muscle Recovery offers full-body red light baths to accelerate tissue healing from head to toe.",
    "Facettes, composite esthétique et corrections du sourire pour sublimer votre dentition avec précision et naturel, selon vos objectifs.",
  ],

  ["Full Body Compression", "Soins des caries &amp; restaurations"],
  [
    "Compression — that is, sustained and prolonged squeezing of the muscles — has long been known to improve blood flow. Centre Dentaire VITA offers its clients rare access to full-body compression garments, increasing healing blood flow to both your upper and lower body at the same time.",
    "Traitement des caries, reconstitutions et soins conservateurs pour préserver vos dents naturelles le plus longtemps possible.",
  ],
  [
    "Compression — that is, sustained and prolonged squeezing of the muscles — has long been known to improve blood flow. Muscle Recovery offers its clients rare access to full-body compression garments, increasing healing blood flow to both your upper and lower body at the same time.",
    "Traitement des caries, reconstitutions et soins conservateurs pour préserver vos dents naturelles le plus longtemps possible.",
  ],

  ["Electric Muscle Stimulation", "Implantologie &amp; prothèses"],
  [
    "Also known as “E-Stim,” electronic muscle stimulation uses tiny, painless electrical impulses, administered through patches on the skin like an ECG, to stimulate the muscles. A common treatment for sports injuries, it can be used on developing problem areas to prevent the worsening of problems — effectively reducing the likelihood of needing surgery.",
    "Remplacement des dents manquantes par des solutions modernes (implants, couronnes, bridges) pour retrouver confort, fonction et esthétique.",
  ],

  ["Heat And Vibration Therapy", "Orthodontie &amp; alignement"],
  [
    "Both heat and vibration soothe the muscles and increase healing blood flow. Muscle recovery provides full-body dual heat and vibration therapy to provide the maximal recovery in the minimum amount of time.",
    "Alignement dentaire pour enfants et adultes, avec des options discrètes et un suivi personnalisé pour un sourire harmonieux.",
  ],
  [
    "Both heat and vibration soothe the muscles and increase healing blood flow. Centre Dentaire VITA provides full-body dual heat and vibration therapy to provide the maximal recovery in the minimum amount of time.",
    "Alignement dentaire pour enfants et adultes, avec des options discrètes et un suivi personnalisé pour un sourire harmonieux.",
  ],

  ["All this in as little as", "Le tout dans un cadre"],
  ["One hour", "moderne &amp; rassurant"],

  // Doctor
  ["Get Your Complementary Mobility Assessment", "Prenez rendez-vous au Centre Dentaire VITA"],
  ["👋 Meet your host", "👋 Votre praticien"],
  ["SOLOMON NORMATOV", "DR. AYOUB EL HARRADI"],
  ["Solomon Normatov", "Dr. Ayoub El Harradi"],
  [
    "As a lifelong athlete, I have been fascinated by muscle recovery from a young age. I carried this fascination into my doctoral studies in physical therapy at St. Joseph’s University in Philadelphia, where I was exposed to the most cutting-edge research on how muscles break down, recover, and grow.",
    "Le Dr. Ayoub El Harradi met l’expertise clinique et l’écoute du patient au cœur de chaque soin. Son approche combine précision technique, prévention et résultats esthétiques naturels.",
  ],
  [
    "After receiving my Doctorate in Physical Therapy, my work in sports medicine exposed me to every kind of musculoskeletal injury imaginable.",
    "Au Centre Dentaire VITA, chaque plan de traitement est expliqué clairement, étape par étape, pour que vous vous sentiez informé et en confiance.",
  ],
  [
    "I found that most regimens prescribed by PTs were woefully incomplete. Evidence-based treatments were out there but most PTs were either unaware of them or only had access to one or two of them. I created Centre Dentaire VITA to take a “kitchen sink” approach to exercise recovery and sports injury prevention — every proven technique for muscle recovery, available under one roof and within one hour.",
    "L’objectif est simple : des soins efficaces, un sourire durable, et une expérience patient soignée — de la première consultation jusqu’au suivi.",
  ],
  [
    "I found that most regimens prescribed by PTs were woefully incomplete. Evidence-based treatments were out there but most PTs were either unaware of them or only had access to one or two of them. I created Muscle Recovery to take a “kitchen sink” approach to exercise recovery and sports injury prevention — every proven technique for muscle recovery, available under one roof and within one hour.",
    "L’objectif est simple : des soins efficaces, un sourire durable, et une expérience patient soignée — de la première consultation jusqu’au suivi.",
  ],

  // Testimonials
  ["Here’s what clients say about Centre Dentaire VITA", "Ce que disent nos patients"],
  ["Here’s what clients say about Muscle Recovery", "Ce que disent nos patients"],
  ["This isn’t just theory either. The results speak for themselves.", "Des résultats concrets, et des sourires qui le confirment."],

  ["Lauren S.", "Sara M."],
  ["Swimmer", "Patiente"],
  [
    "I have been feeling a constant achy feeling in my legs after my workouts that did not seem to go away for months until I tried a muscle recovery session and I felt like I was walking on clouds. My legs never felt better. I felt that I would run for longer and was able to squat more weight during my workout. This is an amazing concept! Thank you for creating this, I’m very pleased and highly recommend it to anyone who works out especially if you do a lot of HIIT workouts like me!",
    "J’avais peur du dentiste depuis longtemps. Au Centre Dentaire VITA, le Dr. Ayoub m’a rassurée et a traité mon problème sans douleur. Mon sourire n’a jamais été aussi beau — je recommande à 100 % !",
  ],

  ["Martin B.", "Youssef K."],
  ["MMA Fighter", "Patient"],
  [
    "I was very skeptical about getting a muscle recovery protocol. I signed up for a free session and I was blown away! I workout 5 days a week and have not taken a day off in 5 years. My body felt so renewed and refreshed. My lower back pain and joint aches have gotten a lot better. I was able to get back in the gym and train like never before and at an advantage over everyone else! It is a must-have for anyone that trains hard or does any athletic activities.",
    "Blanchiment et détartrage faits avec beaucoup de professionnalisme. L’équipe est accueillante et le résultat est naturel. Merci Dr. Ayoub El Harradi !",
  ],

  ["Louis R.", "Nadia B."],
  ["Tennis Player", "Patiente"],
  [
    "I was very skeptical about getting a muscle recovery protocol, however after I tried it for a day, I was blown away! I workout 5 days a week and have not taken a day off in 5 years. My body felt renewed. All those aches and pains have really gotten better. I was able to get back in the gym and train like never before. It almost feels like cheating. I realized how important muscle recovery is for anyone that plays any sports or athletic activities.",
    "Suivi clair, explications simples et soins de qualité. Je suis devenue patiente régulière du Centre Dentaire VITA pour toute la famille.",
  ],

  // Pricing / packages
  ["Say goodbye to the soreness and high risk of injury", "Dites adieu à la douleur et à l’hésitation"],
  ["With your recovery guest pass", "Avec une première consultation au centre"],
  ["Recovery Core", "Formule Essentielle"],
  ["Recovery Plus", "Formule Confort"],
  ["Recovery Elite", "Formule Excellence"],
  ["Heat and Vibration", "Consultation &amp; diagnostic"],
  ["Heat &amp; Vibration", "Consultation &amp; diagnostic"],
  ["Heat & Vibration", "Consultation &amp; diagnostic"],
  ["Vasopneumatic Compression", "Détartrage professionnel"],
  ["Full Body Infrared Light Therapy", "Conseils d’hygiène personnalisés"],
  ["4D Massage Chair", "Radio / bilan si besoin"],
  ["Cold Plunge", "Plan de traitement clair"],
  ["Sauna", "Devis transparent"],
  ["Therapist Assisted Stretch Session", "Séance de blanchiment / esthétique"],
  ["Therapist Assisted Stretch", "Soins esthétiques ciblés"],
  ["Percussion Massage", "Soins conservateurs"],
  ["per visit", "sur devis"],
  ["This plan Includes:", "Cette formule inclut :"],
  ["Select Your Plan", "Choisissez votre formule"],
  ["Circuit Training for Muscle Recovery", "Parcours de soins Centre Dentaire VITA"],
  ["Join now", "Prendre RDV"],
  ["Join Now", "Prendre RDV"],
  ["Sign Up Now", "Envoyer"],
  ["Continue", "Continuer"],
  ["Close modal", "Fermer"],
  ["Previous Slide", "Précédent"],
  ["Next Slide", "Suivant"],
  ["Back to home page", "Retour à l’accueil"],
  ["Subscribing...", "Envoi..."],
  ["Website", "Site web"],
  ["First Name", "Prénom"],
  ["Last Name", "Nom"],
  ["Email Address", "Adresse e-mail"],
  ["Phone Number", "Téléphone"],

  [
    "Still on the fence?",
    "Encore hésitant ?",
  ],
  [
    "I understand the skepticism. To help make it easier for you, Centre Dentaire VITA is pleased to offer two things.",
    "Nous comprenons l’hésitation. Pour vous faciliter la décision, Centre Dentaire VITA vous propose :",
  ],
  [
    "I understand the skepticism. To help make it easier for you, Muscle Recovery is pleased to offer two things.",
    "Nous comprenons l’hésitation. Pour vous faciliter la décision, Centre Dentaire VITA vous propose :",
  ],
  ["Gift", "Accompagnement"],
  [
    "If you sign up for a All Star or Gym Rat package, we’ll throw in a ONE-DAY PASS for the entire “ Spartan” suite of services so you can try all we have to offer.",
    "Un premier rendez-vous pour évaluer vos besoins, répondre à vos questions et construire un plan de soins adapté à votre sourire.",
  ],
  [
    "If you sign up for a All Star or Gym Rat package, we’ll throw in a ONE-DAY PASS for the entire “ Spartan ” suite of services so you can try all we have to offer.",
    "Un premier rendez-vous pour évaluer vos besoins, répondre à vos questions et construire un plan de soins adapté à votre sourire.",
  ],
  ["Guarantee", "Engagement qualité"],
  [
    "We guarantee a noticeable reduction in muscle soreness and pain after one 60-minute session and if it doesn’t happen, we refund your package fee, no questions asked.",
    "Nous nous engageons sur des soins soignés, une communication transparente et un suivi patient attentif à chaque étape.",
  ],
  ["What are you waiting for?", "Qu’attendez-vous ?"],
  [
    "I understand the hesitation. I know you’re busy, and it’s hard to take on one more “thing.” But look at it this way. Every day you train without proper recovery is another day closer to a gym injury.",
    "On reporte souvent le rendez-vous dentaire. Pourtant, chaque mois d’attente peut transformer un petit souci en traitement plus lourd.",
  ],
  [
    "Weeks or even months depressed on the couch. Going stir-crazy out of your mind and worst of all — losing those hard-won gains. Don’t wait one more day. A single day can make all the difference.",
    "Ne laissez pas la douleur ou la gêne s’installer. Un seul rendez-vous peut tout changer pour votre confort et votre sourire.",
  ],
  ["Join Centre Dentaire VITA", "Rejoignez Centre Dentaire VITA"],
  ["Join Muscle Recovery", "Rejoignez Centre Dentaire VITA"],
  ["Happy Muscles in 60 Minutes, or You Don’t Pay!", "Un sourire en santé, avec un praticien à l’écoute"],
  [
    "Sign up for a All Star or Gym Rat package, claim your FREE “ Spartan ” Day Pass!",
    "Réservez votre consultation avec le Dr. Ayoub El Harradi",
  ],
  [
    "Muscle recovery is a process that allows the muscle to return to its pre-exercise state. This includes repairing any muscle damage that occurred during the workout, as well as replenishing energy stores and rebuilding muscle protein.",
    "Centre Dentaire VITA accompagne enfants et adultes pour la prévention, les soins et l’esthétique dentaire — avec des protocoles modernes et un accueil chaleureux.",
  ],

  // Contact leftovers
  ["(561) 515-2970", "Contact via Instagram"],
  ["info@musclerecovery.com", "dr.ayoub_el_harradi"],
  [
    "1025 South Dixie Highway, Delray Beach, FL 33483, United States",
    "Centre Dentaire VITA — Dr. Ayoub El Harradi",
  ],
  ["Copyright © 2026 Muscle Recovery", "Copyright © 2026 Centre Dentaire VITA"],
  ["Copyright © 2026 Centre Dentaire VITA", "Copyright © 2026 Centre Dentaire VITA"],
  ["Go to twitter", "Instagram"],
  ["Go to facebook", "Instagram"],
  ["Go to youtube", "Instagram"],
  ["by", "par"],

  // Form consent snippets (shorten/adapt)
  [
    "I affirm that I've reviewed and accepted MuscleRecovery Terms and Conditions and Privacy Policy",
    "J’accepte les conditions du Centre Dentaire VITA et la politique de confidentialité",
  ],
  [
    "I affirm that I've reviewed and accepted Centre Dentaire VITA Terms and Conditions and Privacy Policy",
    "J’accepte les conditions du Centre Dentaire VITA et la politique de confidentialité",
  ],
  ["MuscleRecovery", "Centre Dentaire VITA"],
];

// Apply longer strings first
pairs.sort((a, b) => b[0].length - a[0].length);
for (const [from, to] of pairs) {
  if (!from) continue;
  html = html.split(from).join(to);
}

// Social links → Instagram
html = html.replace(
  /href="https?:\/\/(?:www\.)?(?:twitter|x|facebook|youtube)\.com\/[^"]*"/gi,
  'href="https://www.instagram.com/dr.ayoub_el_harradi/"'
);
html = html.replace(
  /href="https?:\/\/(?:twitter|facebook|youtube)\.com\/[^"]*"/gi,
  'href="https://www.instagram.com/dr.ayoub_el_harradi/"'
);

// Any leftover musclerecovery.com public links in footer powered-by etc can stay or neutralize
html = html.replace(/https:\/\/musclerecovery\.com\/?/g, "#");
html = html.replace(/musclerecovery\.com/gi, "centredentairevita");

// Inject brand CSS if missing
if (!html.includes("vita-theme.css")) {
  html = html.replace(
    "</head>",
    '<link rel="stylesheet" href="/brand/vita-theme.css"/></head>'
  );
}

// Logo alt
html = html.replace(/alt=""/g, 'alt="Centre Dentaire VITA"');

fs.writeFileSync(htmlPath, html);
console.log("Rebrand applied. Length:", html.length);
console.log("VITA mentions:", (html.match(/Centre Dentaire VITA/g) || []).length);
console.log("Ayoub mentions:", (html.match(/Ayoub/g) || []).length);
console.log("Muscle Recovery left:", (html.match(/Muscle Recovery/g) || []).length);
