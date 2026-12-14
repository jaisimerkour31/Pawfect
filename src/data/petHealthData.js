// Curated, static educational dataset for the Pawfect Pet Health Assistant.
// This is strictly for general pet owner awareness and never substitutes veterinary care.

export const PET_TYPES = [
  {
    value: 'Dog',
    label: 'Dog',
    emoji: '🐶',
    subtitle: 'Canine health & preventive care awareness'
  },
  {
    value: 'Cat',
    label: 'Cat',
    emoji: '🐱',
    subtitle: 'Feline health & preventive care awareness'
  },
  {
    value: 'Rabbit',
    label: 'Rabbit',
    emoji: '🐰',
    subtitle: 'Lagomorph health, GI & preventive care awareness'
  }
];

export const BREEDS_BY_TYPE = {
  Dog: [
    'Golden Retriever',
    'Labrador',
    'German Shepherd',
    'Pug',
    'Beagle',
    'Indian Pariah',
    'Mixed Breed',
    'Other'
  ],
  Cat: [
    'Persian',
    'Siamese',
    'British Shorthair',
    'Bengal',
    'Indian Domestic Shorthair',
    'Mixed Breed',
    'Other'
  ],
  Rabbit: [
    'Holland Lop',
    'Netherland Dwarf',
    'Lionhead',
    'Flemish Giant',
    'Mini Rex',
    'Mixed Breed',
    'Other'
  ]
};

export const GENDERS = ['Male', 'Female'];

export const NEUTERING_OPTIONS = [
  { value: 'Yes', label: 'Yes (Neutered / Spayed)' },
  { value: 'No', label: 'No (Intact)' },
  { value: 'Unknown', label: 'Unknown' }
];

export const DURATION_OPTIONS = [
  { value: 'less_than_24h', label: 'Less than 24 hours' },
  { value: '1_2_days', label: '1–2 days' },
  { value: '3_5_days', label: '3–5 days' },
  { value: 'more_than_5_days', label: 'More than 5 days' }
];

export const EATING_OPTIONS = ['Normal', 'Reduced'];
export const WATER_OPTIONS = ['Normal', 'Increased', 'Reduced'];
export const ACTIVITY_OPTIONS = ['Normal', 'Less Active'];
export const VACCINATION_OPTIONS = ['Completed', 'Pending', 'Unknown'];

export const PLANNER_VACCINATION_STATUSES = [
  'Fully vaccinated',
  'Partially vaccinated',
  'Not vaccinated',
  'Unknown'
];

export const REGION_OPTIONS = [
  'India',
  'United States',
  'United Kingdom',
  'Canada',
  'Australia',
  'European Union',
  'Singapore / Southeast Asia',
  'Middle East',
  'Other'
];

// Species-appropriate life stage helper (returns standardized stage key + user-friendly label)
export function determineLifeStage(petType, ageValue, ageUnit) {
  const num = Number(ageValue);
  if (!petType || !ageValue || Number.isNaN(num) || num < 0) {
    return null;
  }

  const totalMonths = ageUnit === 'years' ? num * 12 : num;

  if (petType === 'Dog') {
    if (totalMonths < 6) {
      return {
        key: 'baby',
        stage: 'Puppy (Baby/Puppy/Kitten)',
        shortLabel: 'Puppy',
        rangeNote: 'Under 6 months — rapid growth & immature immune system',
        totalMonths
      };
    }
    if (totalMonths < 18) {
      return {
        key: 'young',
        stage: 'Young',
        shortLabel: 'Young Dog',
        rangeNote: '6–18 months — adolescent growth & booster transition',
        totalMonths
      };
    }
    if (totalMonths < 84) {
      return {
        key: 'adult',
        stage: 'Adult',
        shortLabel: 'Adult Dog',
        rangeNote: '1.5–7 years — active adult maintenance stage (large breeds may mature/age slightly earlier)',
        totalMonths
      };
    }
    return {
      key: 'senior',
      stage: 'Senior',
      shortLabel: 'Senior Dog',
      rangeNote: '7+ years — senior wellness, joint & organ monitoring stage',
      totalMonths
    };
  }

  if (petType === 'Cat') {
    if (totalMonths < 6) {
      return {
        key: 'baby',
        stage: 'Kitten (Baby/Puppy/Kitten)',
        shortLabel: 'Kitten',
        rangeNote: 'Under 6 months — early kittenhood & maternal immunity transition',
        totalMonths
      };
    }
    if (totalMonths < 24) {
      return {
        key: 'young',
        stage: 'Young',
        shortLabel: 'Young Cat',
        rangeNote: '6–24 months — energetic young feline stage',
        totalMonths
      };
    }
    if (totalMonths < 120) {
      return {
        key: 'adult',
        stage: 'Adult',
        shortLabel: 'Adult Cat',
        rangeNote: '2–10 years — prime adult feline maintenance stage',
        totalMonths
      };
    }
    return {
      key: 'senior',
      stage: 'Senior',
      shortLabel: 'Senior Cat',
      rangeNote: '10+ years — senior feline renal, dental & mobility monitoring',
      totalMonths
    };
  }

  // Rabbit
  if (totalMonths < 4) {
    return {
      key: 'baby',
      stage: 'Baby Rabbit (Baby/Puppy/Kitten)',
      shortLabel: 'Baby Rabbit',
      rangeNote: 'Under 4 months — sensitive digestive flora & weaning/growth stage',
      totalMonths
    };
  }
  if (totalMonths < 12) {
    return {
      key: 'young',
      stage: 'Young',
      shortLabel: 'Young Rabbit',
      rangeNote: '4–12 months — adolescent rabbit transitioning to adult hay-heavy diet',
      totalMonths
    };
  }
  if (totalMonths < 60) {
    return {
      key: 'adult',
      stage: 'Adult',
      shortLabel: 'Adult Rabbit',
      rangeNote: '1–5 years — adult rabbit maintenance stage',
      totalMonths
    };
  }
  return {
    key: 'senior',
    stage: 'Senior',
    shortLabel: 'Senior Rabbit',
    rangeNote: '5+ years — senior rabbit dental, arthritis & weight monitoring',
    totalMonths
  };
}

// Serious emergency red-flag symptoms (applicable across pets)
export const EMERGENCY_SIGNS = [
  {
    id: 'breathing_difficulty',
    label: 'Breathing difficulty / gasping / open-mouth breathing',
    warning: 'Laboured or open-mouth breathing indicates possible respiratory distress and requires immediate emergency veterinary care.'
  },
  {
    id: 'collapse',
    label: 'Collapse, extreme weakness, or unresponsiveness',
    warning: 'Sudden collapse or unresponsiveness is a critical medical emergency; seek an emergency veterinarian right away.'
  },
  {
    id: 'seizures',
    label: 'Seizures, convulsions, or severe tremors',
    warning: 'Seizure activity needs immediate veterinary evaluation to keep your pet safe and identify the underlying cause.'
  },
  {
    id: 'suspected_poisoning',
    label: 'Suspected poisoning or toxin/chocolate/plant ingestion',
    warning: 'Suspected toxin exposure is time-critical. Contact an emergency vet immediately and bring packaging or plant details if safe.'
  },
  {
    id: 'uncontrolled_bleeding',
    label: 'Uncontrolled bleeding or severe trauma',
    warning: 'Continuous bleeding or physical trauma requires immediate emergency stabilization at a veterinary clinic.'
  },
  {
    id: 'inability_to_urinate',
    label: 'Inability to urinate (straining with little or no output)',
    warning: 'Complete or near-complete inability to pass urine can signal a life-threatening urinary blockage and requires emergency veterinary attention.'
  }
];

// Species-specific symptoms matching user requirements
export const SYMPTOMS_BY_TYPE = {
  Dog: [
    {
      id: 'Vomiting',
      label: 'Vomiting',
      explanation: 'Bringing up stomach contents or bile, which may happen from dietary indiscretion, sudden food changes, parasites, or underlying digestive/systemic upset.',
      possibleConcerns: [
        'Dietary indiscretion (eating spoiled food or foreign items) or sudden diet change',
        'Acute gastritis, gastrointestinal irritation, or intestinal parasites',
        'Systemic metabolic, pancreatic, or infectious concerns (especially if repeated or paired with lethargy)'
      ],
      carePrecaution: 'Avoid giving rich treats or table scraps; offer small sips of fresh water only if your dog is alert and keeping fluids down, and seek vet guidance before fasting or feeding bland meals.'
    },
    {
      id: 'Diarrhoea',
      label: 'Diarrhoea',
      explanation: 'Frequent, loose, or watery stools that can quickly lead to fluid and electrolyte loss—especially in puppies and senior dogs.',
      possibleConcerns: [
        'Sudden diet change, food intolerance, or scavenging outdoors',
        'Intestinal parasites (roundworms, hookworms, giardia) or bacterial/viral tummy upset',
        'Stress colitis or inflammatory digestive sensitivity'
      ],
      carePrecaution: 'Keep fresh clean water accessible to prevent dehydration, monitor stool for blood or mucus, and avoid any human anti-diarrhoeal medications.'
    },
    {
      id: 'Loss of appetite',
      label: 'Loss of appetite',
      explanation: 'Refusing meals or showing noticeably reduced interest in food or favourite treats.',
      possibleConcerns: [
        'Nausea, dental discomfort, or mild digestive upset',
        'Fever, infection, pain, or stress from a routine/environment change',
        'Organ or metabolic discomfort if paired with lethargy or thirst changes'
      ],
      carePrecaution: 'Note exact missed meals and whether your dog still drinks water; do not force-feed or give appetite stimulants without veterinary advice.'
    },
    {
      id: 'Excessive scratching',
      label: 'Excessive scratching',
      explanation: 'Persistent itching, chewing paws, or rubbing against furniture beyond normal grooming.',
      possibleConcerns: [
        'External parasites such as fleas, ticks, or skin mites',
        'Environmental allergies (pollen, dust) or food-related skin sensitivity',
        'Secondary bacterial or yeast skin irritation, or ear discomfort'
      ],
      carePrecaution: 'Check gently for fleas, redness, or hot spots without applying human medicated creams; keep bedding clean and dry.'
    },
    {
      id: 'Hair loss',
      label: 'Hair loss',
      explanation: 'Patchy thinning, bald spots, or noticeably heavier shedding than usual.',
      possibleConcerns: [
        'Parasitic skin issues (fleas, mange/mites) or fungal infections like ringworm',
        'Allergic dermatitis causing scratching and hair breakage',
        'Hormonal or nutritional imbalances in adult or senior dogs'
      ],
      carePrecaution: 'Avoid bathing with harsh or human shampoos; note whether patches look scaly, red, or symmetrical to share with your vet.'
    },
    {
      id: 'Coughing',
      label: 'Coughing',
      explanation: 'Repeated hacking, honking, or wet coughs that indicate airway or throat irritation.',
      possibleConcerns: [
        'Upper respiratory irritation or infectious tracheobronchitis (kennel cough)',
        'Airway inflammation, allergies, or throat irritation from collar pulling',
        'Cardiac or lower respiratory concerns, especially in older dogs or flat-faced breeds'
      ],
      carePrecaution: 'Use a harness instead of a neck collar on short leash walks, avoid smoke/aerosols, and monitor breathing rate at rest.'
    },
    {
      id: 'Lethargy',
      label: 'Lethargy',
      explanation: 'Unusual tiredness, reluctance to play or walk, or sleeping much more than normal.',
      possibleConcerns: [
        'Fever, infection, or dehydration from digestive loss',
        'Pain, joint stiffness (especially in senior dogs), or metabolic/organ strain',
        'Post-vaccination mild fatigue (if vaccinated in the last 24–48h) or systemic illness'
      ],
      carePrecaution: 'Provide a quiet, comfortable resting spot in a moderate temperature room and watch closely for new symptoms.'
    },
    {
      id: 'Excessive thirst',
      label: 'Excessive thirst',
      explanation: 'Drinking noticeably more water than usual or emptying the water bowl repeatedly.',
      possibleConcerns: [
        'Fluid compensation after vomiting, diarrhoea, or warm weather',
        'Endocrine or metabolic conditions such as diabetes or Cushing-related changes',
        'Kidney, urinary tract, or (in intact females) uterine concerns that warrant prompt vet testing'
      ],
      carePrecaution: 'Never restrict water access! Instead, measure roughly how much your dog drinks in 24 hours to tell your veterinarian.'
    },
    {
      id: 'Skin irritation',
      label: 'Skin irritation',
      explanation: 'Visible redness, flakiness, bumps, scabs, or moist sore patches ("hot spots").',
      possibleConcerns: [
        'Contact allergy, flea-bite hypersensitivity, or skin fold irritation',
        'Bacterial or fungal skin flare-up from moisture trapped in the coat',
        'Ear or paw fold inflammation'
      ],
      carePrecaution: 'Keep the area clean and dry, prevent excessive licking with a protective collar if advised by a vet, and never apply human antibiotic or steroid ointments.'
    }
  ],
  Cat: [
    {
      id: 'Vomiting',
      label: 'Vomiting',
      explanation: 'Expelling food, liquid, or hairballs—occasional hairballs can happen, but repeated vomiting is not normal in cats.',
      possibleConcerns: [
        'Hairball buildup or eating too fast',
        'Dietary sensitivity, intestinal parasites, or swallowed string/foreign objects',
        'Kidney, thyroid, or gastrointestinal inflammation (especially in adult/senior cats)'
      ],
      carePrecaution: 'Keep hair/threads out of reach, brush long coats gently, and contact a vet promptly if vomiting repeats more than once or twice.'
    },
    {
      id: 'Diarrhoea',
      label: 'Diarrhoea',
      explanation: 'Soft, unformed, or watery litter-box stools that dehydrate cats faster than many owners realize.',
      possibleConcerns: [
        'Sudden diet switch, rich treats, or dairy intolerance (cats are commonly lactose intolerant)',
        'Intestinal parasites or mild viral/bacterial GI upset',
        'Food allergy or inflammatory bowel sensitivity'
      ],
      carePrecaution: 'Do not give milk or human tummy medicines; keep litter boxes spotless and encourage hydration with fresh water.'
    },
    {
      id: 'Loss of appetite',
      label: 'Loss of appetite',
      explanation: 'Skipping meals or eating markedly less—in cats, going even 24–48 hours without food carries extra metabolic risk.',
      possibleConcerns: [
        'Dental pain, mouth ulcers, or nausea',
        'Upper respiratory congestion (cats often refuse food if they cannot smell it)',
        'Stress, fever, or underlying kidney/liver/systemic illness'
      ],
      carePrecaution: 'Monitor closely; cats that stop eating completely for more than 24 hours (or sooner in kittens) need prompt veterinary attention to prevent fatty liver complications.'
    },
    {
      id: 'Sneezing',
      label: 'Sneezing',
      explanation: 'Repeated sneezing fits, sometimes paired with watery or thick nasal discharge.',
      possibleConcerns: [
        'Feline upper respiratory tract infection (viral or bacterial)',
        'Dust, scented litter, smoke, or household fragrance irritation',
        'Nasal irritation or dental root inflammation'
      ],
      carePrecaution: 'Switch to unscented, low-dust litter, avoid aerosols/incense, and gently wipe nasal moisture with a soft damp cloth.'
    },
    {
      id: 'Excessive grooming',
      label: 'Excessive grooming',
      explanation: 'Over-licking, chewing fur, or creating thin/bald patches—often on the belly, flanks, or legs.',
      possibleConcerns: [
        'Fleas or skin allergies causing localized itchiness',
        'Stress-induced over-grooming (psychogenic alopecia) from routine changes',
        'Localized discomfort or pain beneath the skin (such as urinary discomfort near the lower belly)'
      ],
      carePrecaution: 'Look gently for fleas or red bumps, provide calm hiding spaces and predictable routines, and avoid scented topical sprays.'
    },
    {
      id: 'Difficulty urinating',
      label: 'Difficulty urinating',
      explanation: 'Frequent trips to the litter box, straining, crying while attempting to urinate, or passing only tiny drops.',
      possibleConcerns: [
        'Feline Lower Urinary Tract Disease (FLUTD) or stress-related bladder inflammation',
        'Urinary tract infection or urinary crystals/stones',
        'Partial or developing urethral blockage (especially life-threatening in male cats)'
      ],
      carePrecaution: 'Monitor litter box output immediately—if no urine is being passed, treat this as an immediate veterinary emergency.'
    },
    {
      id: 'Lethargy',
      label: 'Lethargy',
      explanation: 'Hiding away, sleeping far more than usual, or showing no interest in play or interaction.',
      possibleConcerns: [
        'Pain, fever, or hidden infection (cats naturally mask discomfort)',
        'Dehydration or lack of caloric intake',
        'Metabolic, kidney, or systemic conditions in adult or senior cats'
      ],
      carePrecaution: 'Keep your cat in a quiet, warm, stress-free room with easy access to water and a low-entry litter box.'
    },
    {
      id: 'Eye discharge',
      label: 'Eye discharge',
      explanation: 'Watery, cloudy, or yellowish crusting around one or both eyes, or squinting.',
      possibleConcerns: [
        'Feline upper respiratory irritation or conjunctivitis',
        'Tear-duct overflow (common in flat-faced breeds like Persians)',
        'Corneal scratch or foreign dust particle irritation'
      ],
      carePrecaution: 'Gently wipe the outer corner with warm clean water on a soft cotton pad (one fresh pad per eye); never use human eye drops.'
    },
    {
      id: 'Changes in drinking habits',
      label: 'Changes in drinking habits',
      explanation: 'Noticeably increased thirst (hanging around water bowls/taps) or suddenly drinking much less.',
      possibleConcerns: [
        'Kidney function changes, diabetes, or hyperthyroidism (common causes of increased thirst in older cats)',
        'Dehydration or nausea causing reduced drinking',
        'Urinary discomfort'
      ],
      carePrecaution: 'Provide multiple fresh water bowls or a cat fountain away from the litter box, and share changes in water intake with your vet.'
    }
  ],
  Rabbit: [
    {
      id: 'Loss of appetite',
      label: 'Loss of appetite',
      explanation: 'Refusing hay, pellets, or leafy greens—for rabbits, even 12 hours without eating is urgent because their gut must keep moving continuously.',
      possibleConcerns: [
        'Developing Gastrointestinal (GI) Stasis, a potentially life-threatening slowdown of gut movement',
        'Dental spurs or overgrown teeth causing pain while chewing hay',
        'Pain, stress, temperature shock, or underlying infection'
      ],
      carePrecaution: 'Urgent rabbit warning: Monitor closely and contact a rabbit-savvy veterinarian right away if appetite does not return quickly. Offer fresh fragrant hay and leafy herbs, but do not force-feed unless instructed by a vet.'
    },
    {
      id: 'Reduced or no droppings',
      label: 'Reduced or no droppings',
      explanation: 'Fewer, smaller, dry, or absent faecal pellets in the litter tray.',
      possibleConcerns: [
        'Gastrointestinal (GI) Stasis or gut slowdown requiring urgent veterinary care',
        'Dehydration or insufficient dietary fibre/hay intake',
        'Hair/fur blockage or painful dental/abdominal condition'
      ],
      carePrecaution: 'Urgent rabbit warning: Significantly reduced or absent droppings is an emergency indicator in rabbits. Seek prompt veterinary assistance immediately.'
    },
    {
      id: 'Diarrhoea',
      label: 'Diarrhoea',
      explanation: 'Watery stool or messy wet faeces (true diarrhoea is very serious in rabbits, especially young kits).',
      possibleConcerns: [
        'Sudden diet change, excess sugary fruits/treats, or spoiled greens',
        'Intestinal bacterial imbalance (dysbiosis) or parasites such as coccidia in baby/young rabbits',
        'Distinguish watery diarrhoea (urgent) from soft uneaten cecotropes'
      ],
      carePrecaution: 'Stop treats/fruits immediately, ensure unlimited clean grass hay and fresh water, keep the hindquarters clean and dry, and contact a rabbit vet promptly.'
    },
    {
      id: 'Sneezing',
      label: 'Sneezing',
      explanation: 'Repeated sneezing, nose rubbing with front paws, or nasal wetness/discharge.',
      possibleConcerns: [
        'Upper respiratory bacterial irritation (commonly called "snuffles" / Pasteurella-related)',
        'Dusty hay, cedar/pine shavings, or ammonia buildup in housing',
        'Dental root irritation affecting nasal passages'
      ],
      carePrecaution: 'Use dust-extracted hay and paper-based bedding, ensure good ventilation without cold drafts, and avoid scented cleaners near the enclosure.'
    },
    {
      id: 'Head tilt',
      label: 'Head tilt',
      explanation: 'Holding the head twisted to one side, loss of balance, rolling, or rapid eye flicking.',
      possibleConcerns: [
        'Inner or middle ear infection affecting balance',
        'Parasitic neurological inflammation (such as Encephalitozoon cuniculi)',
        'Vestibular or neurological emergency requiring prompt rabbit-savvy vet care'
      ],
      carePrecaution: 'Place your rabbit in a padded, low-sided safe enclosure to prevent rolling injuries and seek urgent veterinary examination.'
    },
    {
      id: 'Excessive scratching',
      label: 'Excessive scratching',
      explanation: 'Frequent ear shaking, scratching around the neck/ears, or flaky skin/dandruff.',
      possibleConcerns: [
        'Fur mites ("walking dandruff") or ear mites',
        'Fleas (if sharing space with dogs/cats)',
        'Dry skin or localized skin irritation'
      ],
      carePrecaution: 'Never use dog or cat flea drops on a rabbit—many canine/feline spot-on products (such as fipronil) are toxic to rabbits. Ask a rabbit vet for safe treatment.'
    },
    {
      id: 'Lethargy',
      label: 'Lethargy',
      explanation: 'Sitting hunched in a corner, teeth grinding loudly, reluctance to hop, or ignoring favourite greens.',
      possibleConcerns: [
        'Abdominal pain, gas, or early GI stasis (rabbits hide illness until quite uncomfortable)',
        'Fever, infection, or heat stress (rabbits overheat easily above 26–28°C)',
        'Underlying dental or systemic illness'
      ],
      carePrecaution: 'Keep your rabbit in a quiet, cool (18–22°C) room away from loud noises and monitor eating and droppings hourly.'
    },
    {
      id: 'Abnormal breathing',
      label: 'Abnormal breathing',
      explanation: 'Rapid flared nostrils, audible wheezing, head raised to breathe, or open-mouth breathing.',
      possibleConcerns: [
        'Respiratory tract infection or pneumonia',
        'Heat stroke or severe stress',
        'Heart or chest fluid pressure (especially in senior rabbits)'
      ],
      carePrecaution: 'Rabbits are obligate nasal breathers—open-mouth or laboured breathing is an immediate emergency. Minimize handling stress and rush to a veterinarian.'
    }
  ]
};

// Breed-specific educational awareness (ONLY factual, well-established awareness; never assumes disease)
export const BREED_AWARENESS = {
  Dog: {
    'Golden Retriever': {
      summary: 'Golden Retrievers are generally sturdy companions, though owners often keep an eye on skin/ear moisture, allergies, and joint comfort as they mature.',
      relevantSymptoms: ['Excessive scratching', 'Skin irritation', 'Hair loss', 'Lethargy'],
      tip: 'Dry ears thoroughly after baths or play in water and maintain healthy weight for joint longevity.'
    },
    Labrador: {
      summary: 'Labradors are food-motivated and active; owners commonly monitor ear health, weight balance, and occasional stomach upset from scavenging.',
      relevantSymptoms: ['Vomiting', 'Diarrhoea', 'Excessive scratching', 'Lethargy'],
      tip: 'Keep trash and non-food items secure, and support lean body condition to protect hips and elbows.'
    },
    'German Shepherd': {
      summary: 'German Shepherds benefit from attentive digestive care, skin/coat monitoring, and senior hip/mobility support.',
      relevantSymptoms: ['Diarrhoea', 'Skin irritation', 'Hair loss', 'Lethargy'],
      tip: 'Stick to consistent, balanced meals and watch for subtle hind-leg stiffness in adult and senior years.'
    },
    Pug: {
      summary: 'As a flat-faced (brachycephalic) breed, Pugs have shorter airways and facial skin folds that make them sensitive to heat, exertion, and skin-fold moisture.',
      relevantSymptoms: ['Coughing', 'Skin irritation', 'Lethargy', 'Excessive scratching'],
      tip: 'Always use a chest harness instead of a neck collar, avoid warm midday walks, and keep facial folds clean and dry.'
    },
    Beagle: {
      summary: 'Beagles have long floppy ears and keen noses—they are prone to scavenging outdoors and trapping moisture inside ear canals.',
      relevantSymptoms: ['Vomiting', 'Diarrhoea', 'Excessive scratching', 'Skin irritation'],
      tip: 'Check ears weekly for odour or redness and prevent opportunistic snacking on walks.'
    },
    'Indian Pariah': {
      summary: 'Indian Pariah dogs are resilient and well-adapted to local climates, though routine parasite control, tick awareness, and balanced nutrition remain essential.',
      relevantSymptoms: ['Excessive scratching', 'Skin irritation', 'Hair loss', 'Lethargy'],
      tip: 'Consistent tick/flea prevention and annual boosters keep Pariahs thriving.'
    }
  },
  Cat: {
    Persian: {
      summary: 'Persians have long dense coats and flat facial features, making them more sensitive to tear staining, hairballs, grooming mats, and warm temperatures.',
      relevantSymptoms: ['Eye discharge', 'Vomiting', 'Excessive grooming', 'Loss of appetite'],
      tip: 'Daily gentle brushing and wiping tear areas with warm water helps prevent mats and eye irritation.'
    },
    Siamese: {
      summary: 'Siamese cats are vocal, slender, and social; owners commonly watch for dental tartar buildup, upper respiratory sensitivity, and stress-related habits.',
      relevantSymptoms: ['Sneezing', 'Eye discharge', 'Loss of appetite', 'Excessive grooming'],
      tip: 'Maintain routine dental checks and provide daily interactive play to reduce boredom or stress.'
    },
    'British Shorthair': {
      summary: 'British Shorthairs have plush coats and relaxed temperaments, so watching portion sizes, hydration, and activity keeps urinary and heart wellness on track.',
      relevantSymptoms: ['Lethargy', 'Difficulty urinating', 'Changes in drinking habits'],
      tip: 'Encourage daily play and fresh water intake to support healthy weight and urinary tract comfort.'
    },
    Bengal: {
      summary: 'Bengals are athletic and curious cats that thrive on mental stimulation; boredom or stress can show up as over-grooming or litter-box sensitivity.',
      relevantSymptoms: ['Excessive grooming', 'Diarrhoea', 'Difficulty urinating'],
      tip: 'Provide vertical climbing spaces and puzzle feeders alongside consistent diet.'
    },
    'Indian Domestic Shorthair': {
      summary: 'Indian Domestic Shorthairs are hardy and adaptable companions that benefit from consistent indoor parasite prevention, hydration, and regular dental/vaccine care.',
      relevantSymptoms: ['Sneezing', 'Vomiting', 'Excessive scratching', 'Changes in drinking habits'],
      tip: 'Routine deworming, balanced hydration, and keeping vaccines current support lifelong health.'
    }
  },
  Rabbit: {
    'Holland Lop': {
      summary: 'Holland Lops have drooping ears and compact faces, so owners pay extra attention to ear ventilation, dental wear from hay, and steady gut movement.',
      relevantSymptoms: ['Head tilt', 'Loss of appetite', 'Reduced or no droppings'],
      tip: 'Check lop ears gently for wax or odour and ensure 80%+ of daily diet is fresh long-strand grass hay.'
    },
    'Netherland Dwarf': {
      summary: 'Netherland Dwarfs are tiny breeds with small jaws, making regular dental checks and immediate attention to reduced eating or droppings especially helpful.',
      relevantSymptoms: ['Loss of appetite', 'Reduced or no droppings', 'Sneezing', 'Eye discharge'],
      tip: 'Encourage constant hay chewing to wear down continuously growing molars and monitor tiny pellets daily.'
    },
    Lionhead: {
      summary: 'Lionheads have fluffy manes that shed seasonally; grooming helps prevent excess fur ingestion during self-cleaning, which can slow gut motility.',
      relevantSymptoms: ['Reduced or no droppings', 'Loss of appetite', 'Excessive scratching'],
      tip: 'Brush the mane and coat regularly during moulting and provide unlimited hay and water to keep fur moving through the gut.'
    },
    'Flemish Giant': {
      summary: 'Flemish Giants are large, heavy-boned rabbits that need soft, supportive flooring to protect their hocks and extra space for gentle movement.',
      relevantSymptoms: ['Lethargy', 'Abnormal breathing', 'Loss of appetite'],
      tip: 'Avoid wire-bottom cages, provide cushioned fleece/mats, and monitor resting comfort as they age.'
    },
    'Mini Rex': {
      summary: 'Mini Rex rabbits have plush, velvety fur with thinner paw padding, so soft resting surfaces help prevent sore hocks.',
      relevantSymptoms: ['Lethargy', 'Excessive scratching', 'Loss of appetite'],
      tip: 'Keep nails neatly trimmed and provide soft padded surfaces in their favourite resting zones.'
    }
  }
};

// Comprehensive Vaccination & Preventive Care Knowledge Base
export const VACCINATION_CARE_GUIDE = {
  Dog: {
    coreVaccines: [
      'DHPPi / DHPP (Canine Distemper, Infectious Hepatitis/Adenovirus, Parvovirus, Parainfluenza) — essential protection against severe, often contagious viral illnesses.',
      'Rabies — legally required in many regions and vital for both pet and public safety.'
    ],
    lifestyleVaccines: [
      'Leptospirosis (often recommended in wet/urban areas), Bordetella (for boarding, grooming, or dog parks), and Canine Coronavirus depending on local vet risk assessment.'
    ],
    byStage: {
      baby: {
        seriesTitle: 'Puppy Initial Vaccination Series (6–16 Weeks)',
        scheduleSummary: 'Puppies typically begin their core DHPPi series at 6–8 weeks of age, receiving booster doses every 3–4 weeks until about 16 weeks old, along with a Rabies vaccine around 12–16 weeks (timing varies by local law and vet protocol).',
        deworming: 'Frequent puppy deworming is usually recommended every 2 weeks until 12 weeks old, then monthly until 6 months.',
        checkups: 'Veterinary checkups at each puppy vaccine visit to track growth, teeth, weight, and heart/coat health.',
        dental: 'Check baby teeth gently and introduce finger brushing early so adult dental care becomes easy.',
        parasite: 'Age-appropriate flea, tick, and heartworm prevention approved specifically for puppy weight.',
        nutrition: '3–4 small balanced puppy-formulated meals daily with constant access to clean fresh water.'
      },
      young: {
        seriesTitle: 'Young Dog 1-Year Booster & Transition',
        scheduleSummary: 'After completing the puppy series, dogs receive an important 1-year booster for core vaccines (DHPPi and Rabies) to solidify long-term immunity.',
        deworming: 'Typically every 1–3 months depending on outdoor exposure and local veterinarian advice.',
        checkups: 'Annual wellness exam to verify adult weight, neutering/spaying considerations, and parasite screening.',
        dental: 'Establish regular tooth brushing (several times a week) using pet-safe enzymatic toothpaste.',
        parasite: 'Year-round flea, tick, and mosquito/heartworm prevention tailored to body weight.',
        nutrition: 'Transition gradually to adult maintenance diet around 12 months (or slightly later for giant breeds) with measured portions.'
      },
      adult: {
        seriesTitle: 'Adult Dog Core Boosters & Preventive Wellness',
        scheduleSummary: 'Adult dogs maintain protection with booster vaccinations (often annually or every 1–3 years depending on vaccine type, local regulations, and veterinary guidance).',
        deworming: 'Routine deworming every 3 months (or fecal testing + targeted deworming) as advised by your vet.',
        checkups: 'At least one comprehensive annual physical exam to catch subtle skin, ear, or weight changes early.',
        dental: 'Regular brushing, safe dental chews, and periodic vet oral checks to prevent tartar and gum disease.',
        parasite: 'Consistent year-round flea, tick, and intestinal/heartworm prevention.',
        nutrition: 'Complete adult dog food matched to activity level, plus unlimited fresh water.'
      },
      senior: {
        seriesTitle: 'Senior Dog Tailored Vaccination & Senior Screening',
        scheduleSummary: 'Senior dogs still benefit from ongoing immunity checks—your veterinarian may customize booster intervals or recommend blood/titre checks based on health status.',
        deworming: 'Continued quarterly deworming or fecal checks, especially if immunity is lower.',
        checkups: 'Biannual (every 6 months) vet wellness exams including blood/urine screening, joint checks, and heart listening.',
        dental: 'Gentle oral monitoring for loose teeth, gum inflammation, or bad breath.',
        parasite: 'Year-round gentle parasite protection without skipping winter months.',
        nutrition: 'Easily digestible senior-balanced nutrition, joint-friendly weight management, and close monitoring of drinking habits.'
      }
    }
  },
  Cat: {
    coreVaccines: [
      'FVRCP (Feline Panleukopenia / Distemper, Feline Herpesvirus-1 / Rhinotracheitis, and Calicivirus) — core protection even for strictly indoor cats.',
      'Rabies — essential core vaccine in many jurisdictions and critical for household safety.'
    ],
    lifestyleVaccines: [
      'FeLV (Feline Leukemia Virus) is strongly discussed for kittens and any cat with outdoor access or multi-cat exposure.'
    ],
    byStage: {
      baby: {
        seriesTitle: 'Kitten Initial Vaccination Series (6–16 Weeks)',
        scheduleSummary: 'Kittens generally begin FVRCP vaccines at 6–8 weeks, with boosters every 3–4 weeks until ~16 weeks of age, plus Rabies around 12–16 weeks as directed by your veterinarian.',
        deworming: 'Early kitten deworming typically every 2 weeks up to 12 weeks, then monthly until 6 months.',
        checkups: 'Wellness checks during each kitten vaccine visit to monitor weight gain, eyes, ears, and socialisation.',
        dental: 'Inspect gums during teething and gently accustom your kitten to mouth handling.',
        parasite: 'Kitten-safe flea and ear-mite prevention (never use dog parasite products on cats).',
        nutrition: 'Nutrient-dense kitten meals (wet + dry options) 3–4 times daily and fresh water away from the litter box.'
      },
      young: {
        seriesTitle: 'Young Cat 1-Year Booster & Lifestyle Review',
        scheduleSummary: 'A 1-year booster for FVRCP and Rabies locks in reliable protection after the kitten series.',
        deworming: 'Every 1–3 months for outdoor cats, or every 3–6 months for indoor cats per vet advice.',
        checkups: 'Annual checkup to review indoor/outdoor lifestyle, spay/neuter care, and dental alignment.',
        dental: 'Start gentle feline tooth brushing or vet-approved dental treats.',
        parasite: 'Monthly flea/mite prevention, especially if other pets go outdoors.',
        nutrition: 'Transition to adult cat food around 12 months; wet food helps support natural hydration.'
      },
      adult: {
        seriesTitle: 'Adult Cat Core Maintenance & Indoor Wellness',
        scheduleSummary: 'Adult cats receive FVRCP and Rabies boosters on schedules confirmed by their vet (often 1–3 years depending on vaccine brand and local laws).',
        deworming: 'Routine deworming every 3–6 months based on lifestyle and hunting/outdoor exposure.',
        checkups: 'Annual physical examination including weight, heart, coat, and oral check.',
        dental: 'Annual dental inspection by a vet to catch early resorptive lesions or gingivitis.',
        parasite: 'Consistent flea, tick, and intestinal parasite control—even indoor cats can pick up fleas brought inside.',
        nutrition: 'High-protein balanced feline diet with strong focus on moisture intake (water bowls/fountains/wet food).'
      },
      senior: {
        seriesTitle: 'Senior Cat Preventive Care & Organ Monitoring',
        scheduleSummary: 'Senior cats still require tailored vaccine protection; your vet will balance booster frequency with overall organ and immune health.',
        deworming: 'Routine fecal screening or gentle scheduled deworming as recommended.',
        checkups: 'Every 6 months veterinary checkups with blood pressure, kidney, and thyroid screening.',
        dental: 'Close dental care—mouth pain in senior cats often shows up quietly as reduced appetite.',
        parasite: 'Keep safe flea and mite prevention active year-round.',
        nutrition: 'Easy-to-chew, hydration-rich senior meals and low-entry litter trays for joint comfort.'
      }
    }
  },
  Rabbit: {
    coreVaccines: [
      'Rabbit Hemorrhagic Disease Virus (RHDV1 & RHDV2) and Myxomatosis — major viral threats where present.',
      'Important Regional Note: Rabbit vaccine recommendations and availability vary significantly by country and region (some regions use annual combined RHDV/Myxomatosis vaccines, while others require special import or RHDV2-only protocols). Confirm exact local availability with an exotic or rabbit-savvy veterinarian.'
    ],
    lifestyleVaccines: [
      'Even indoor rabbits can be exposed via insects (mosquitoes/fleas), contaminated hay, or shoes—ask a local exotic vet what protection is available in your area.'
    ],
    byStage: {
      baby: {
        seriesTitle: 'Baby Rabbit Early Care & Regional Vaccine Timing',
        scheduleSummary: 'Depending on regional vaccine brand, initial rabbit vaccinations (where available) often begin from 5–10 weeks of age. Confirm local timing and availability with a rabbit-savvy vet.',
        deworming: 'Routine blanket deworming is not always used without fecal testing—ask an exotic vet before giving any parasite products.',
        checkups: 'Early wellness exam to confirm sex, check front incisors, and establish a healthy baseline weight.',
        dental: 'Unlimited hay after weaning helps naturally wear down teeth that grow continuously.',
        parasite: 'Mosquito netting and clean indoor housing help reduce insect-borne risks; never use dog/cat flea treatments.',
        nutrition: 'Gradual introduction of unlimited hay and safe leafy greens (avoid sudden sugary treats that upset baby rabbit guts).'
      },
      young: {
        seriesTitle: 'Young Rabbit Immunity, Diet Transition & Neutering Prep',
        scheduleSummary: 'Keep regional RHDV/Myxomatosis schedules current if available locally, and discuss spay/neuter timing with your exotic vet (especially helpful for uterine cancer prevention in females and calmer behaviour).',
        deworming: 'Targeted parasite checks if outdoor grass or multi-pet contact occurs.',
        checkups: 'Annual or pre-neuter checkup including molar and ear inspection.',
        dental: 'Chewing long-strand grass hay (Timothy/orchard) for 80%+ of intake keeps molars properly ground.',
        parasite: 'Keep bedding dry and inspect ears/coat for dandruff or mites.',
        nutrition: 'Transition smoothly from alfalfa/junior pellets to unlimited grass hay, measured adult pellets, and fresh greens.'
      },
      adult: {
        seriesTitle: 'Adult Rabbit Annual Boosters & GI/Dental Wellness',
        scheduleSummary: 'Where rabbit vaccines (RHDV1/RHDV2, Myxomatosis) are available, annual boosters are commonly recommended. Because vaccine availability varies by region, confirm your schedule with a qualified rabbit veterinarian.',
        deworming: 'Fecal screening or targeted vet-prescribed treatment if mites or internal parasites are suspected.',
        checkups: 'Yearly (or more frequent) exotic vet exam focusing on molar alignment, heart, lungs, and hocks.',
        dental: 'Daily unlimited hay and safe willow/applewood chew sticks—tooth spurs often cause sudden refusal to eat.',
        parasite: 'Keep indoor areas clean and protected from flies/mosquitoes (especially in warm months to prevent flystrike).',
        nutrition: '80–85% unlimited grass hay, fresh daily leafy greens, minimal pellets, and a heavy ceramic bowl of fresh water.'
      },
      senior: {
        seriesTitle: 'Senior Rabbit Gentle Monitoring & Comfort Care',
        scheduleSummary: 'Senior rabbits still benefit from regional vaccine protection confirmed by a rabbit-savvy vet alongside gentler handling and environmental care.',
        deworming: 'Vet-guided parasite checks only as needed.',
        checkups: 'Every 6 months exotic vet exams to detect dental spurs, arthritis, weight loss, or heart strain early.',
        dental: 'Watch closely for drooling, selective eating, or smaller droppings, which can indicate dental soreness.',
        parasite: 'Daily hygiene checks around the hindquarters to keep senior rabbits clean and safe from skin irritation or flies.',
        nutrition: 'Maintain high-fibre hay intake, ensure easy low-entry litter boxes, and monitor water intake closely.'
      }
    }
  }
};
