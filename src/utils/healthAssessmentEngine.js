import {
  SYMPTOMS_BY_TYPE,
  EMERGENCY_SIGNS,
  BREED_AWARENESS,
  VACCINATION_CARE_GUIDE,
  DURATION_OPTIONS,
  determineLifeStage
} from '../data/petHealthData.js';

// Pure, deterministic, rule-based educational assessment engine.
// Generates dynamic educational awareness based on animal type, breed, gender,
// neutering status, age/life stage, symptoms, duration, daily habits, and vaccination status.
export function generateHealthAssessment(formData) {
  const {
    petType,
    breed,
    customBreed,
    gender,
    neuteringStatus,
    ageValue,
    ageUnit,
    symptoms = [],
    emergencySigns = [],
    duration,
    eatingHabits,
    waterIntake,
    activityLevel,
    vaccinationStatus,
    previousConditions
  } = formData;

  const lifeStage = determineLifeStage(petType, ageValue, ageUnit);
  const speciesSymptoms = SYMPTOMS_BY_TYPE[petType] || [];
  const selectedSymptomDetails = speciesSymptoms.filter((s) => symptoms.includes(s.id));
  const selectedEmergencyDetails = EMERGENCY_SIGNS.filter((e) => emergencySigns.includes(e.id));
  const durationLabel =
    DURATION_OPTIONS.find((d) => d.value === duration)?.label || 'Not specified';

  const displayBreed =
    breed === 'Other'
      ? customBreed?.trim() || 'Other / Custom Breed'
      : breed || 'Not specified';

  // --------------------------------------------------------------------------
  // 1. Evaluate Emergency & Urgent Warnings
  // --------------------------------------------------------------------------
  const emergencyWarnings = [];

  selectedEmergencyDetails.forEach((item) => {
    emergencyWarnings.push({
      title: item.label,
      message: item.warning
    });
  });

  // Rabbit-specific critical warnings
  if (petType === 'Rabbit') {
    const hasAppetiteDrop =
      symptoms.includes('Loss of appetite') || eatingHabits === 'Reduced';
    const hasDroppingDrop = symptoms.includes('Reduced or no droppings');

    if (hasAppetiteDrop || hasDroppingDrop) {
      emergencyWarnings.push({
        title: 'Urgent Rabbit Digestive Warning (Possible GI Stasis)',
        message:
          'In rabbits, reduced eating, refusal to eat, or a noticeable drop/absence of droppings is an urgent warning sign. A rabbit’s digestive tract must stay moving continuously—contact a rabbit-savvy veterinarian immediately rather than waiting to see if it improves.'
      });
    }

    if (symptoms.includes('Abnormal breathing')) {
      emergencyWarnings.push({
        title: 'Urgent Rabbit Respiratory Warning',
        message:
          'Rabbits breathe primarily through their noses. Open-mouth breathing, wheezing, or flared nostrils requires immediate emergency veterinary assistance.'
      });
    }

    if (symptoms.includes('Head tilt')) {
      emergencyWarnings.push({
        title: 'Urgent Rabbit Balance / Neurological Warning',
        message:
          'A sudden head tilt or loss of balance in a rabbit needs prompt, same-day veterinary assessment to investigate inner ear or neurological causes safely.'
      });
    }

    if (symptoms.includes('Diarrhoea')) {
      emergencyWarnings.push({
        title: 'Urgent Rabbit Diarrhoea Warning',
        message:
          'True watery diarrhoea in rabbits (especially young kits) can cause rapid dehydration and gut imbalance. Seek prompt veterinary assistance.'
      });
    }
  }

  // Cat urinary warning
  if (petType === 'Cat' && symptoms.includes('Difficulty urinating')) {
    const isMale = gender === 'Male';
    emergencyWarnings.push({
      title: isMale
        ? 'Urgent Male Cat Urinary Warning'
        : 'Urgent Feline Urinary Warning',
      message: isMale
        ? 'Straining or difficulty urinating in male cats carries a high risk of urethral blockage, which can become life-threatening within hours. Contact an emergency or same-day veterinarian immediately—especially if little or no urine is passing.'
        : 'Difficulty or straining while urinating can signal painful bladder inflammation, infection, or urinary blockage. Seek prompt same-day veterinary evaluation.'
    });
  }

  // Puppy / Kitten acute digestive combo warning
  if (
    (petType === 'Dog' || petType === 'Cat') &&
    lifeStage?.key === 'baby' &&
    (symptoms.includes('Vomiting') || symptoms.includes('Diarrhoea'))
  ) {
    emergencyWarnings.push({
      title: `Vulnerable ${lifeStage.shortLabel} Alert`,
      message: `Young ${petType.toLowerCase()}s under 6 months have small fluid reserves and developing immune systems. Vomiting, diarrhoea, or lethargy can cause dehydration quickly—especially if vaccinations are ${vaccinationStatus.toLowerCase()}. Seek prompt veterinary care.`
    });
  }

  const isEmergency =
    selectedEmergencyDetails.length > 0 ||
    (petType === 'Rabbit' &&
      (symptoms.includes('Loss of appetite') ||
        symptoms.includes('Reduced or no droppings') ||
        symptoms.includes('Abnormal breathing') ||
        eatingHabits === 'Reduced'));

  const isUrgentSameDay =
    !isEmergency &&
    (emergencyWarnings.length > 0 ||
      (symptoms.includes('Vomiting') && symptoms.includes('Diarrhoea')) ||
      (petType === 'Cat' &&
        (symptoms.includes('Loss of appetite') || eatingHabits === 'Reduced') &&
        (duration === '1_2_days' || duration === '3_5_days' || duration === 'more_than_5_days')) ||
      (lifeStage?.key === 'senior' &&
        symptoms.includes('Lethargy') &&
        (eatingHabits === 'Reduced' || waterIntake !== 'Normal')));

  // --------------------------------------------------------------------------
  // 2. Symptom Explanations & Possible Health Concerns (No Diagnosis Claims)
  // --------------------------------------------------------------------------
  const symptomExplanations = selectedSymptomDetails.map((s) => ({
    symptom: s.label,
    explanation: s.explanation,
    concerns: s.possibleConcerns,
    precaution: s.carePrecaution
  }));

  const combinedConcerns = [];

  // Cluster logic for richer, non-generic awareness
  const hasDigestive =
    symptoms.some((s) =>
      ['Vomiting', 'Diarrhoea', 'Loss of appetite', 'Reduced or no droppings'].includes(s)
    ) || eatingHabits === 'Reduced';

  const hasRespiratory = symptoms.some((s) =>
    ['Coughing', 'Sneezing', 'Abnormal breathing', 'Eye discharge'].includes(s)
  );

  const hasSkinCoat = symptoms.some((s) =>
    ['Excessive scratching', 'Hair loss', 'Skin irritation', 'Excessive grooming'].includes(s)
  );

  const hasHydrationUrinary =
    symptoms.some((s) =>
      ['Excessive thirst', 'Changes in drinking habits', 'Difficulty urinating'].includes(s)
    ) || waterIntake !== 'Normal';

  if (hasDigestive) {
    if (petType === 'Rabbit') {
      combinedConcerns.push(
        'Digestive slowdown (GI stasis), dental chewing discomfort, dietary imbalance, or stress-related gut sensitivity are common possibilities a rabbit-savvy vet will check.'
      );
    } else {
      combinedConcerns.push(
        'Digestive symptoms alongside appetite or energy changes may point toward mild dietary upset, intestinal parasites, food sensitivity, or systemic illness—especially if lasting beyond 24–48 hours.'
      );
    }
  }

  if (hasRespiratory) {
    if (petType === 'Dog') {
      combinedConcerns.push(
        'Upper airway irritation, contagious respiratory exposure (such as kennel cough), environmental irritants, or—in senior/brachycephalic dogs—cardiorespiratory strain are possible areas a vet evaluates.'
      );
    } else if (petType === 'Cat') {
      combinedConcerns.push(
        'Upper respiratory infections, airborne irritants (scented litter, smoke), or eye/nasal inflammation are common causes your veterinarian can assess.'
      );
    } else {
      combinedConcerns.push(
        'Rabbit sneezing or breathing changes can involve upper respiratory bacteria, dusty bedding/hay irritation, or dental root proximity to nasal passages.'
      );
    }
  }

  if (hasSkinCoat) {
    combinedConcerns.push(
      'Skin, coat, or grooming changes often relate to external parasites (fleas/mites), environmental or food allergies, localized skin irritation, or stress-triggered grooming.'
    );
  }

  if (hasHydrationUrinary) {
    combinedConcerns.push(
      'Changes in thirst or urination habits can reflect hydration shifts, urinary tract inflammation, or metabolic/kidney changes (particularly important to check in adult and senior pets).'
    );
  }

  if (activityLevel === 'Less Active' && !symptoms.includes('Lethargy')) {
    combinedConcerns.push(
      'Reduced activity even without other severe signs can be an early clue of mild discomfort, joint stiffness (especially in seniors), fever, or stress.'
    );
  }

  if (
    vaccinationStatus !== 'Completed' &&
    lifeStage?.key === 'baby' &&
    symptoms.length > 0
  ) {
    combinedConcerns.push(
      `Because vaccination status is "${vaccinationStatus}" for a young ${lifeStage.shortLabel.toLowerCase()}, contagious viral infections are an important possibility to rule out early with a veterinarian.`
    );
  }

  if (previousConditions?.trim()) {
    combinedConcerns.push(
      `Given the noted history ("${previousConditions.trim()}"), current signs may be connected to a flare-up or sensitivity related to that earlier condition—share those records with your vet.`
    );
  }

  // Fallback if user selected 0 symptoms (e.g., preventive wellness check or minor habit change)
  if (combinedConcerns.length === 0) {
    combinedConcerns.push(
      `No specific acute symptoms were selected for this ${lifeStage?.shortLabel.toLowerCase() || petType.toLowerCase()}. Staying proactive with routine wellness exams, balanced nutrition, and up-to-date preventive care helps catch subtle changes early.`
    );
  }

  // --------------------------------------------------------------------------
  // 3. Breed, Gender & Neutering Awareness (Never assumes disease)
  // --------------------------------------------------------------------------
  const profileNotes = [];
  const breedInfo = BREED_AWARENESS[petType]?.[breed];

  if (breedInfo) {
    const overlapping = breedInfo.relevantSymptoms.filter((s) => symptoms.includes(s));
    profileNotes.push({
      title: `${breed} Breed Awareness`,
      detail: `${breedInfo.summary} ${
        overlapping.length > 0
          ? `Note: Selected sign(s) (${overlapping.join(', ')}) are among areas ${breed} owners commonly discuss with their vet, though only a veterinary exam can identify the actual cause.`
          : 'This is general breed education and does not assume your pet has any condition.'
      }`,
      tip: breedInfo.tip
    });
  } else if (breed) {
    profileNotes.push({
      title: `${displayBreed} Profile Note`,
      detail:
        petType === 'Rabbit'
          ? 'Regardless of breed, rabbits benefit most from unlimited grass hay, steady dropping checks, and gentle handling.'
          : `Every ${petType.toLowerCase()}—including ${displayBreed} companions—benefits from individualized veterinary screening rather than breed assumptions alone.`,
      tip: 'Keep a brief note of your pet’s normal weight, appetite, and energy so subtle changes stand out early.'
    });
  }

  // Gender & Neutering educational awareness
  if (gender) {
    if (
      gender === 'Female' &&
      neuteringStatus === 'No' &&
      (petType === 'Dog' || petType === 'Cat') &&
      (lifeStage?.key === 'adult' || lifeStage?.key === 'senior') &&
      (symptoms.includes('Lethargy') ||
        symptoms.includes('Loss of appetite') ||
        symptoms.includes('Vomiting') ||
        symptoms.includes('Excessive thirst') ||
        symptoms.includes('Changes in drinking habits'))
    ) {
      profileNotes.push({
        title: 'Intact Female Reproductive Awareness',
        detail: `In unspayed adult or senior female ${petType.toLowerCase()}s, combinations like lethargy, appetite loss, vomiting, or increased thirst should be evaluated promptly by a veterinarian so reproductive concerns (such as uterine infection) can be checked alongside other causes.`,
        tip: 'Mention heat cycle dates and spay status clearly to your veterinarian.'
      });
    } else if (gender === 'Female' && neuteringStatus === 'No' && petType === 'Rabbit') {
      profileNotes.push({
        title: 'Intact Female Rabbit Preventive Note',
        detail:
          'Veterinarians often discuss spaying female rabbits once mature as a preventive step for long-term reproductive health and calmer behaviour.',
        tip: 'Ask a rabbit-savvy vet about safe timing and pre-procedure health checks.'
      });
    } else if (neuteringStatus === 'No' || neuteringStatus === 'Unknown') {
      profileNotes.push({
        title: 'Gender & Spay/Neuter Context',
        detail: `Knowing whether a ${gender.toLowerCase()} ${petType.toLowerCase()} is neutered/spayed helps veterinarians interpret urinary, hormonal, and behavioural signs accurately.`,
        tip: 'If neutering status is unknown (for example, with a newly rescued pet), a vet can usually check during a wellness exam.'
      });
    } else if (neuteringStatus === 'Yes') {
      profileNotes.push({
        title: 'Neutered / Spayed Wellness Note',
        detail: `Neutered or spayed ${petType.toLowerCase()}s often have slightly lower daily calorie needs; maintaining lean weight and strong hydration supports long-term urinary and joint comfort.`,
        tip: 'Measure meals consistently and keep fresh water inviting.'
      });
    }
  }

  // --------------------------------------------------------------------------
  // 4. Veterinary Consultation Recommendation & Checklist
  // --------------------------------------------------------------------------
  let consultationUrgency = 'Routine / Preventive Check';
  let consultationRecommended = false;
  let consultationSummary = '';

  if (isEmergency) {
    consultationUrgency = 'Immediate Emergency Veterinary Care';
    consultationRecommended = true;
    consultationSummary =
      'Emergency or critical warning signs are present. Please contact an emergency veterinary clinic or your veterinarian immediately—do not wait to monitor at home.';
  } else if (isUrgentSameDay) {
    consultationUrgency = 'Urgent Same-Day Veterinary Visit';
    consultationRecommended = true;
    consultationSummary =
      'The combination of your pet’s age, species, and symptoms calls for prompt same-day veterinary evaluation to prevent dehydration or worsening discomfort.';
  } else if (
    symptoms.length >= 2 ||
    duration === '3_5_days' ||
    duration === 'more_than_5_days' ||
    (symptoms.length === 1 && (eatingHabits === 'Reduced' || activityLevel === 'Less Active'))
  ) {
    consultationUrgency = 'Prompt Veterinary Consultation (Within 24–48 Hours)';
    consultationRecommended = true;
    consultationSummary =
      'Multiple signs, reduced appetite/activity, or symptoms lasting more than a couple of days should be checked by a qualified veterinarian for proper examination and safe treatment.';
  } else if (symptoms.length === 1) {
    consultationUrgency = 'Monitor Closely & Consult a Veterinarian if No Improvement';
    consultationRecommended = true;
    consultationSummary =
      'Even a single mild symptom should be discussed with your veterinarian if it persists beyond 24 hours, worsens, or is joined by appetite, water, or energy changes.';
  } else {
    consultationUrgency = 'Routine Wellness Checkup Recommended';
    consultationRecommended = false;
    consultationSummary =
      vaccinationStatus === 'Completed'
        ? 'No current warning signs were reported. Continue your pet’s regular preventive checkups and keep observing daily eating, drinking, and bathroom habits.'
        : `No acute symptoms were selected, though because vaccination status is "${vaccinationStatus}", scheduling a routine veterinary wellness visit is strongly recommended.`;
  }

  const vetShareChecklist = [
    `Pet profile: ${petType} (${displayBreed}), ${ageValue} ${ageUnit} (${lifeStage?.shortLabel || 'Stage unknown'}), ${gender || 'Gender not specified'}, Spayed/Neutered: ${neuteringStatus || 'Not specified'}.`,
    `Exact symptoms observed (${symptoms.length > 0 ? symptoms.join(', ') : 'None reported'}) and duration (${durationLabel}).`,
    `Daily habits: Eating (${eatingHabits}), Water intake (${waterIntake}), Activity level (${activityLevel}).`,
    petType === 'Rabbit'
      ? 'Number, size, and consistency of droppings over the last 12–24 hours, plus how much hay was eaten.'
      : 'Frequency and appearance of stools, urination, or any vomiting episodes (a photo on your phone helps the vet!).',
    `Vaccination status: ${vaccinationStatus}${
      previousConditions?.trim()
        ? `; Prior medical history: ${previousConditions.trim()}`
        : '; any diet changes, treats, or possible access to plants/household items.'
    }`
  ];

  // --------------------------------------------------------------------------
  // 5. Recommended Next Steps
  // --------------------------------------------------------------------------
  const recommendedNextSteps = [];

  if (isEmergency) {
    recommendedNextSteps.push(
      'Call the nearest emergency veterinary hospital now to let them know you are on the way and describe the urgent symptoms.'
    );
    recommendedNextSteps.push(
      'Keep your pet calm, warm (or cool if overheating), and safely supported during transport without forcing food, water, or medicines.'
    );
  } else if (consultationRecommended) {
    recommendedNextSteps.push(
      `Contact your veterinarian to book a ${
        isUrgentSameDay ? 'same-day' : 'prompt'
      } checkup and share the summary checklist below.`
    );
  } else {
    recommendedNextSteps.push(
      'Continue observing your pet’s normal eating, drinking, bathroom output, and play energy over the next few days.'
    );
  }

  if (duration === '3_5_days' || duration === 'more_than_5_days') {
    recommendedNextSteps.push(
      `Because symptoms have lasted ${durationLabel.toLowerCase()}, avoid waiting further—persistent symptoms rarely resolve safely without a professional exam.`
    );
  }

  if (waterIntake === 'Reduced' || eatingHabits === 'Reduced') {
    recommendedNextSteps.push(
      'Track exact food and water intake over the next 12–24 hours; reduced intake raises dehydration and energy risks.'
    );
  }

  if (vaccinationStatus === 'Unknown') {
    recommendedNextSteps.push(
      'Check adoption papers, shelter records, or previous clinic receipts to clarify vaccination history before your vet visit.'
    );
  } else if (vaccinationStatus === 'Pending') {
    recommendedNextSteps.push(
      'Keep your pet away from unfamiliar animals, parks, or high-traffic areas until your veterinarian confirms vaccines are up to date.'
    );
  }

  recommendedNextSteps.push(
    'Never give human pain relievers, cold/stomach tablets, or leftover prescriptions—many human medicines are toxic to dogs, cats, and rabbits.'
  );

  // --------------------------------------------------------------------------
  // 6. Vaccination & Preventive Care Card (Animal + Life Stage + Status)
  // --------------------------------------------------------------------------
  const speciesGuide = VACCINATION_CARE_GUIDE[petType];
  const stageKey = lifeStage?.key || 'adult';
  const stageGuide = speciesGuide?.byStage[stageKey] || speciesGuide?.byStage.adult;

  let statusGuidance = '';
  if (vaccinationStatus === 'Completed') {
    statusGuidance =
      'Great job keeping vaccinations marked as Completed! Keep your vet clinic’s booster reminders handy so immunity stays strong through every life stage.';
  } else if (vaccinationStatus === 'Pending') {
    statusGuidance =
      'Since vaccinations are currently Pending, schedule an appointment with your veterinarian soon to plan or finish the recommended doses safely.';
  } else {
    statusGuidance =
      'Because vaccination status is Unknown, we strongly recommend consulting a veterinarian and checking previous medical records, shelter paperwork, or microchip records. Your vet can advise on safe catch-up protection.';
  }

  const vaccinationAndPreventiveCare = {
    petType,
    lifeStageLabel: lifeStage?.stage || 'Adult',
    vaccinationStatus,
    statusGuidance,
    seriesTitle: stageGuide?.seriesTitle,
    scheduleSummary: stageGuide?.scheduleSummary,
    coreVaccines: speciesGuide?.coreVaccines || [],
    lifestyleVaccines: speciesGuide?.lifestyleVaccines || [],
    preventiveItems: [
      { label: 'Deworming Awareness', text: stageGuide?.deworming },
      { label: 'Regular Vet Checkups', text: stageGuide?.checkups },
      { label: 'Dental Care', text: stageGuide?.dental },
      { label: 'Parasite Prevention', text: stageGuide?.parasite },
      { label: 'Nutrition & Hydration', text: stageGuide?.nutrition }
    ],
    regionalRabbitNote:
      petType === 'Rabbit'
        ? 'Rabbit vaccine recommendations and availability vary by region and country. Always check with a local exotic or rabbit-savvy veterinarian for approved vaccines near you.'
        : null,
    scheduleDisclaimer:
      'Not every animal needs an identical vaccination schedule—age, lifestyle, health history, and local disease risk all matter. Your final vaccination schedule must always be confirmed by a qualified veterinarian.'
  };

  // --------------------------------------------------------------------------
  // 7. General Care Tips (Safe, Practical, Non-Medical Precautions)
  // --------------------------------------------------------------------------
  const generalCareTips = [
    'Offer clean, fresh drinking water in an easily reachable bowl at all times (never withhold water unless specifically instructed by a veterinarian).',
    'Provide a quiet, draft-free, comfortable resting space away from loud household noise and rough play while your pet is under the weather.',
    'Do NOT give human medications, home herbal remedies, essential oils, or leftover prescriptions from another pet—they can be dangerous or fatal.',
    'Avoid sudden diet changes or rich human table scraps; keep a simple log of meals, water, stools, and urination to help your vet.'
  ];

  // Add symptom-specific safe precautions
  selectedSymptomDetails.forEach((s) => {
    if (s.carePrecaution) {
      generalCareTips.push(`${s.label}: ${s.carePrecaution}`);
    }
  });

  if (petType === 'Rabbit') {
    generalCareTips.push(
      'Rabbit Care Essential: Keep unlimited fresh grass hay (such as Timothy or meadow hay) available, maintain a cool indoor temperature (around 18–22°C), and never use dog/cat flea products on a rabbit.'
    );
  } else if (petType === 'Cat') {
    generalCareTips.push(
      'Cat Care Essential: Keep litter boxes clean, quiet, and easy to enter, and never give dairy milk or dog-only parasite treatments to cats.'
    );
  } else if (petType === 'Dog') {
    generalCareTips.push(
      'Dog Care Essential: Keep walks short and calm if your dog seems tired or is coughing, and use a chest harness rather than a tight neck collar.'
    );
  }

  return {
    generatedAt: new Date().toISOString(),
    profileSummary: {
      petType,
      breed: displayBreed,
      gender,
      neuteringStatus: neuteringStatus || 'Not specified',
      ageDisplay: `${ageValue} ${ageUnit}`,
      lifeStage,
      symptoms,
      emergencySigns: selectedEmergencyDetails.map((e) => e.label),
      durationLabel,
      eatingHabits,
      waterIntake,
      activityLevel,
      vaccinationStatus,
      previousConditions: previousConditions?.trim() || 'None reported'
    },
    isEmergency,
    isUrgentSameDay,
    emergencyWarnings,
    possibleHealthConcerns: {
      symptomExplanations,
      combinedConcerns,
      profileNotes
    },
    recommendedNextSteps,
    vetConsultation: {
      urgency: consultationUrgency,
      recommended: consultationRecommended,
      summary: consultationSummary,
      vetShareChecklist
    },
    vaccinationAndPreventiveCare,
    generalCareTips
  };
}