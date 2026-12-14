import { GoogleGenAI, Type } from '@google/genai';

// Frontend Google Gen AI SDK integration for Pet Health & Nutrition Planner.
// Uses VITE_GEMINI_API_KEY from the root .env file.

const ALLOWED_PET_TYPES = ['Dog', 'Cat', 'Rabbit'];
const ALLOWED_GENDERS = ['Male', 'Female'];
const ALLOWED_VACCINATION_STATUSES = [
  'Fully vaccinated',
  'Partially vaccinated',
  'Not vaccinated',
  'Unknown'
];

const PLACEHOLDER_KEYS = new Set([
  'YOUR_ACTUAL_API_KEY_HERE',
  'your_gemini_api_key_here'
]);

const PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    safetyNotice: { type: Type.STRING },
    vaccinationRoadmap: {
      type: Type.OBJECT,
      properties: {
        overview: { type: Type.STRING },
        lifeStageAwareness: { type: Type.STRING },
        regionalNote: { type: Type.STRING },
        vetConfirmationNote: { type: Type.STRING },
        timeline: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              vaccineName: { type: Type.STRING },
              category: { type: Type.STRING },
              purpose: { type: Type.STRING },
              recommendedAgeOrStage: { type: Type.STRING },
              initialSeriesInfo: { type: Type.STRING },
              boosterInfo: { type: Type.STRING },
              status: {
                type: Type.STRING,
                enum: ['Due', 'Upcoming', 'Completed', 'Consult a Vet']
              },
              importantNotes: { type: Type.STRING }
            },
            required: [
              'vaccineName',
              'category',
              'purpose',
              'recommendedAgeOrStage',
              'initialSeriesInfo',
              'boosterInfo',
              'status',
              'importantNotes'
            ]
          }
        }
      },
      required: [
        'overview',
        'lifeStageAwareness',
        'regionalNote',
        'vetConfirmationNote',
        'timeline'
      ]
    },
    nutritionPlan: {
      type: Type.OBJECT,
      properties: {
        dailyRequirements: {
          type: Type.OBJECT,
          properties: {
            generalGuidance: { type: Type.STRING },
            proteinAndNutrients: { type: Type.STRING },
            balancedNutritionImportance: { type: Type.STRING },
            hydrationRequirements: { type: Type.STRING }
          },
          required: [
            'generalGuidance',
            'proteinAndNutrients',
            'balancedNutritionImportance',
            'hydrationRequirements'
          ]
        },
        recommendedFoodCategories: {
          type: Type.OBJECT,
          properties: {
            suitableCategories: { type: Type.ARRAY, items: { type: Type.STRING } },
            ageAppropriateGuidance: { type: Type.STRING },
            optionsToDiscussWithVet: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: [
            'suitableCategories',
            'ageAppropriateGuidance',
            'optionsToDiscussWithVet'
          ]
        },
        foodsToAvoid: {
          type: Type.OBJECT,
          properties: {
            toxicOrUnsafeFoods: { type: Type.ARRAY, items: { type: Type.STRING } },
            digestiveRiskFoods: { type: Type.ARRAY, items: { type: Type.STRING } },
            dietaryWarnings: { type: Type.STRING }
          },
          required: ['toxicOrUnsafeFoods', 'digestiveRiskFoods', 'dietaryWarnings']
        },
        feedingRoutine: {
          type: Type.OBJECT,
          properties: {
            mealFrequency: { type: Type.STRING },
            routineAwareness: { type: Type.STRING },
            portionGuidance: { type: Type.STRING }
          },
          required: ['mealFrequency', 'routineAwareness', 'portionGuidance']
        },
        specialConsiderations: {
          type: Type.OBJECT,
          properties: {
            lifeStageNutrition: { type: Type.STRING },
            neuteringConsiderations: { type: Type.STRING },
            breedConsiderations: { type: Type.STRING },
            allergyAndConditionNotes: { type: Type.STRING }
          },
          required: [
            'lifeStageNutrition',
            'neuteringConsiderations',
            'breedConsiderations',
            'allergyAndConditionNotes'
          ]
        }
      },
      required: [
        'dailyRequirements',
        'recommendedFoodCategories',
        'foodsToAvoid',
        'feedingRoutine',
        'specialConsiderations'
      ]
    },
    preventiveHealthcare: {
      type: Type.OBJECT,
      properties: {
        dewormingAwareness: { type: Type.STRING },
        dentalCare: { type: Type.STRING },
        grooming: { type: Type.STRING },
        parasitePrevention: { type: Type.STRING },
        regularCheckups: { type: Type.STRING }
      },
      required: [
        'dewormingAwareness',
        'dentalCare',
        'grooming',
        'parasitePrevention',
        'regularCheckups'
      ]
    },
    veterinaryRecommendations: {
      type: Type.OBJECT,
      properties: {
        discussionPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
        missingInfoToConfirm: { type: Type.ARRAY, items: { type: Type.STRING } },
        vetSignOffReminder: { type: Type.STRING }
      },
      required: ['discussionPoints', 'missingInfoToConfirm', 'vetSignOffReminder']
    }
  },
  required: [
    'safetyNotice',
    'vaccinationRoadmap',
    'nutritionPlan',
    'preventiveHealthcare',
    'veterinaryRecommendations'
  ]
};

function validatePetPlannerInput(payload) {
  if (!payload || typeof payload !== 'object') {
    return 'Invalid request payload.';
  }
  const petName = String(payload.petName || '').trim();
  if (petName.length > 60) {
    return 'Pet name must be 60 characters or fewer.';
  }
  if (!ALLOWED_PET_TYPES.includes(payload.petType)) {
    return 'Pet type must be Dog, Cat, or Rabbit.';
  }
  if (!String(payload.breed || '').trim()) {
    return 'Please select or enter a breed.';
  }
  if (!ALLOWED_GENDERS.includes(payload.gender)) {
    return 'Please select Male or Female for gender.';
  }
  const ageNum = Number(payload.ageValue);
  if (!payload.ageValue || Number.isNaN(ageNum) || ageNum <= 0) {
    return 'Please provide a valid age greater than 0.';
  }
  if (!['months', 'years'].includes(payload.ageUnit)) {
    return 'Age unit must be months or years.';
  }
  if (!ALLOWED_VACCINATION_STATUSES.includes(payload.vaccinationStatus)) {
    return 'Please select a valid vaccination status.';
  }
  return null;
}

function normalizePayload(payload) {
  return {
    ...payload,
    petName: String(payload.petName || '').trim() || `Your ${payload.petType}`,
    region: String(payload.region || '').trim() || 'General / India',
    neuteringStatus: payload.neuteringStatus || 'Unknown'
  };
}

function buildGeminiPrompt(pet) {
  return `You are a veterinary education assistant for Pawfect, a pet care and adoption platform.
Generate a personalised, responsible, educational Pet Health & Nutrition Plan in valid JSON strictly matching the response schema.

PET PROFILE SUBMITTED BY OWNER:
- Pet Name: ${pet.petName}
- Animal Type: ${pet.petType}
- Breed: ${pet.breed}
- Gender: ${pet.gender}
- Age: ${pet.ageValue} ${pet.ageUnit}
- Calculated Life Stage: ${pet.lifeStage}
- Current Weight: ${pet.weight ? `${pet.weight} ${pet.weightUnit || 'kg'}` : 'Not provided'}
- Neutering / Spaying Status: ${pet.neuteringStatus || 'Not specified'}
- Existing Medical Conditions: ${pet.medicalConditions || 'None reported'}
- Known Food Allergies: ${pet.foodAllergies || 'None reported'}
- Current Diet: ${pet.currentDiet || 'Not specified'}
- Current Vaccination Status: ${pet.vaccinationStatus}
- Country / Region: ${pet.region}

STRICT MEDICAL & AI SAFETY RULES:
1. This is an EDUCATIONAL AWARENESS tool ONLY—never diagnose a disease, never prescribe medications or dosages, never recommend human medicines, and never suggest delaying veterinary care.
2. Do NOT assume a disease or nutritional deficiency solely from breed or gender. Only mention well-established, general breed or neutering considerations when relevant and clearly framed as general awareness.
3. Do NOT prescribe therapeutic/prescription diets or claim exact daily calorie/gram amounts when weight, body condition score, or activity/clinical data is insufficient—explain clearly what a veterinarian should confirm.
4. VACCINATION ROADMAP RULES:
   - Order the timeline chronologically from early life / initial series through current age, adult boosters, and senior considerations.
   - Include separate, species-accurate vaccines for ${pet.petType} (e.g., for Dogs: DHPP/DHPPi, Rabies, plus relevant non-core like Leptospirosis/Bordetella based on region/lifestyle; for Cats: FVRCP, Rabies, plus FeLV where relevant; for Rabbits: RHDV1, RHDV2, Myxomatosis).
   - For Rabbits: explicitly explain that rabbit vaccine availability and recommendations vary significantly by country/region (${pet.region}), so local availability must be verified with an exotic/rabbit-savvy vet.
   - Status rules: Use "Completed" ONLY when the user confirmed "Fully vaccinated" AND that life-stage series is clearly in the past/completed; otherwise use "Due", "Upcoming", or "Consult a Vet" (especially when vaccination status is "Unknown" or "Partially vaccinated", or region-dependent).
   - Never invent exact calendar due dates. Always state that the final schedule must be confirmed by a qualified veterinarian.
5. NUTRITION PLAN RULES:
   - Directly address any reported food allergies (${pet.foodAllergies || 'none reported'}) and existing medical conditions (${pet.medicalConditions || 'none reported'}) in both Foods to Avoid and Special Considerations, recommending veterinary guidance for clinical conditions.
   - Include species-accurate toxic/unsafe foods to avoid (e.g., chocolate/grapes/xylitol/onions for dogs; onions/lilies/garlic/raw dough/dairy for cats; iceberg lettuce/chocolate/onions/high-sugar/starchy foods for rabbits) plus anything matching reported allergies.
   - Tailor feeding routine and life stage guidance to ${pet.lifeStage} (${pet.ageValue} ${pet.ageUnit}) and ${pet.neuteringStatus || 'unspecified'} neutering status.
6. Keep tone warm, clear, concise, and easy for ordinary pet owners to read.`;
}

function mapGeminiError(err) {
  const status = Number(err?.status || err?.statusCode || err?.code) || 0;
  const rawMessage = String(err?.message || '');
  const lower = rawMessage.toLowerCase();

  if (
    status === 401 ||
    status === 403 ||
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  ) {
    return new Error(
      'Invalid or unauthorized Gemini API key. Please check VITE_GEMINI_API_KEY in .env.'
    );
  }

  if (
    status === 429 ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota') ||
    lower.includes('rate limit') ||
    lower.includes('too many requests')
  ) {
    return new Error(
      'Gemini API rate limit or quota reached. Please wait a moment and try again.'
    );
  }

  if (
    status === 503 &&
    (lower.includes('high demand') || lower.includes('unavailable'))
  ) {
    return new Error(
      'Gemini AI is temporarily experiencing high demand. Please click Retry in a moment.'
    );
  }

  if (
    status === 503 ||
    status === 504 ||
    lower.includes('failed to fetch') ||
    lower.includes('network') ||
    lower.includes('timeout')
  ) {
    return new Error(
      'Network error while connecting to Google Gemini API. Please check your internet connection and retry.'
    );
  }

  if (status === 404 || lower.includes('not found')) {
    return new Error(
      'Configured Gemini model is unavailable. Check VITE_GEMINI_MODEL in .env (e.g., gemini-3.5-flash-lite).'
    );
  }

  return new Error(rawMessage || 'Unable to generate your pet health & nutrition plan. Please retry.');
}

function isRetryableModelError(err) {
  const status = Number(err?.status || err?.statusCode || err?.code) || 0;
  const lower = String(err?.message || '').toLowerCase();
  return status === 503 || status === 404 || lower.includes('high demand') || lower.includes('unavailable');
}

export async function fetchPetHealthNutritionPlan(rawPayload, signal) {
  const validationError = validatePetPlannerInput(rawPayload);
  if (validationError) {
    throw new Error(validationError);
  }
  const payload = normalizePayload(rawPayload);

  const apiKey = (import.meta.env.VITE_GEMINI_API_KEY || '').trim();
  if (!apiKey || PLACEHOLDER_KEYS.has(apiKey)) {
    throw new Error(
      'Gemini API key is missing. Set VITE_GEMINI_API_KEY in your .env file and restart the dev server.'
    );
  }

  if (signal?.aborted) {
    const abortErr = new Error('Request cancelled.');
    abortErr.name = 'AbortError';
    throw abortErr;
  }

  const primaryModel = (import.meta.env.VITE_GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  const candidateModels = [...new Set([primaryModel, 'gemini-3.5-flash', 'gemini-3.5-flash-lite'])];
  const ai = new GoogleGenAI({ apiKey });

  let response;
  let usedModel = primaryModel;
  let lastErr;

  for (const model of candidateModels) {
    if (signal?.aborted) {
      const abortErr = new Error('Request cancelled.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }

    try {
      response = await ai.models.generateContent({
        model,
        contents: buildGeminiPrompt(payload),
        config: {
          temperature: 0.4,
          maxOutputTokens: 4096,
          responseMimeType: 'application/json',
          responseSchema: PLAN_RESPONSE_SCHEMA
        }
      });
      usedModel = model;
      lastErr = null;
      break;
    } catch (err) {
      lastErr = err;
      if (!isRetryableModelError(err)) {
        throw mapGeminiError(err);
      }
    }
  }

  if (lastErr) {
    if (signal?.aborted) {
      const abortErr = new Error('Request cancelled.');
      abortErr.name = 'AbortError';
      throw abortErr;
    }
    throw mapGeminiError(lastErr);
  }

  if (signal?.aborted) {
    const abortErr = new Error('Request cancelled.');
    abortErr.name = 'AbortError';
    throw abortErr;
  }

  const rawText = response?.text;
  if (!rawText) {
    throw new Error('Gemini returned an empty response. Please try again.');
  }

  let parsed;
  try {
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/```$/i, '')
      .trim();
    parsed = JSON.parse(cleaned);
  } catch {
    throw new Error('Could not parse structured AI response. Please retry.');
  }

  return {
    modelUsed: usedModel,
    generatedAt: new Date().toISOString(),
    petProfile: {
      petName: payload.petName,
      petType: payload.petType,
      breed: payload.breed,
      gender: payload.gender,
      ageDisplay: `${payload.ageValue} ${payload.ageUnit}`,
      lifeStage: payload.lifeStage,
      weightDisplay: payload.weight
        ? `${payload.weight} ${payload.weightUnit || 'kg'}`
        : 'Not provided',
      neuteringStatus: payload.neuteringStatus || 'Not specified',
      medicalConditions: payload.medicalConditions || 'None reported',
      foodAllergies: payload.foodAllergies || 'None reported',
      currentDiet: payload.currentDiet || 'Not specified',
      vaccinationStatus: payload.vaccinationStatus,
      region: payload.region
    },
    plan: parsed
  };
}
