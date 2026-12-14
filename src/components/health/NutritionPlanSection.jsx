import React from 'react';
import {
  Utensils,
  Droplets,
  CheckCircle2,
  Ban,
  Clock,
  Sparkles
} from 'lucide-react';

export default function NutritionPlanSection({ nutrition }) {
  if (!nutrition) return null;

  const {
    dailyRequirements,
    recommendedFoodCategories,
    foodsToAvoid,
    feedingRoutine,
    specialConsiderations
  } = nutrition;

  return (
    <section className="planner-dashboard-section">
      <div className="planner-section-header">
        <div className="health-card-icon">
          <Utensils size={22} />
        </div>
        <div>
          <h3>3. Personalised Nutrition Plan</h3>
          <p>
            Educational feeding awareness tailored to species, life stage, neutering status, allergies, and medical notes.
          </p>
        </div>
      </div>

      <div className="planner-nutrition-grid">
        {/* A. Daily Nutrition Requirements */}
        <article className="planner-subcard">
          <div className="planner-subcard-head">
            <Droplets size={19} />
            <h4>A. Daily Nutrition Requirements</h4>
          </div>
          <div className="planner-subcard-body">
            <p><strong>General Guidance:</strong> {dailyRequirements?.generalGuidance}</p>
            <p><strong>Protein & Essential Nutrients:</strong> {dailyRequirements?.proteinAndNutrients}</p>
            <p><strong>Balanced Nutrition:</strong> {dailyRequirements?.balancedNutritionImportance}</p>
            <p><strong>Hydration Requirements:</strong> {dailyRequirements?.hydrationRequirements}</p>
          </div>
        </article>

        {/* B. Recommended Food Categories */}
        <article className="planner-subcard">
          <div className="planner-subcard-head">
            <CheckCircle2 size={19} />
            <h4>B. Recommended Food Categories</h4>
          </div>
          <div className="planner-subcard-body">
            <div>
              <strong>Suitable Food Categories:</strong>
              <ul className="health-bullet-list">
                {(recommendedFoodCategories?.suitableCategories || []).map((cat, idx) => (
                  <li key={idx}>{cat}</li>
                ))}
              </ul>
            </div>
            <p><strong>Age-Appropriate Guidance:</strong> {recommendedFoodCategories?.ageAppropriateGuidance}</p>
            <div>
              <strong>Options to Discuss With a Veterinarian:</strong>
              <ul className="health-bullet-list">
                {(recommendedFoodCategories?.optionsToDiscussWithVet || []).map((opt, idx) => (
                  <li key={idx}>{opt}</li>
                ))}
              </ul>
            </div>
          </div>
        </article>

        {/* C. Foods to Avoid */}
        <article className="planner-subcard planner-subcard-danger">
          <div className="planner-subcard-head">
            <Ban size={19} />
            <h4>C. Foods to Avoid</h4>
          </div>
          <div className="planner-subcard-body">
            <div>
              <strong>Toxic or Unsafe Foods:</strong>
              <ul className="health-bullet-list">
                {(foodsToAvoid?.toxicOrUnsafeFoods || []).map((food, idx) => (
                  <li key={idx}>{food}</li>
                ))}
              </ul>
            </div>
            <div>
              <strong>Digestive Risk / Sensitivity Foods:</strong>
              <ul className="health-bullet-list">
                {(foodsToAvoid?.digestiveRiskFoods || []).map((food, idx) => (
                  <li key={idx}>{food}</li>
                ))}
              </ul>
            </div>
            <p><strong>Important Warnings:</strong> {foodsToAvoid?.dietaryWarnings}</p>
          </div>
        </article>

        {/* D. Feeding Routine */}
        <article className="planner-subcard">
          <div className="planner-subcard-head">
            <Clock size={19} />
            <h4>D. Feeding Routine</h4>
          </div>
          <div className="planner-subcard-body">
            <p><strong>Meal Frequency:</strong> {feedingRoutine?.mealFrequency}</p>
            <p><strong>Routine Awareness:</strong> {feedingRoutine?.routineAwareness}</p>
            <p><strong>Portion Guidance:</strong> {feedingRoutine?.portionGuidance}</p>
          </div>
        </article>

        {/* E. Special Nutritional Considerations */}
        <article className="planner-subcard planner-subcard-full">
          <div className="planner-subcard-head">
            <Sparkles size={19} />
            <h4>E. Special Nutritional Considerations</h4>
          </div>
          <div className="planner-subcard-body planner-special-grid">
            <div>
              <h5>Life Stage Nutrition</h5>
              <p>{specialConsiderations?.lifeStageNutrition}</p>
            </div>
            <div>
              <h5>Neutering / Spaying Considerations</h5>
              <p>{specialConsiderations?.neuteringConsiderations}</p>
            </div>
            <div>
              <h5>Breed Considerations (General Awareness)</h5>
              <p>{specialConsiderations?.breedConsiderations}</p>
            </div>
            <div>
              <h5>Allergies & Medical Conditions</h5>
              <p>{specialConsiderations?.allergyAndConditionNotes}</p>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
