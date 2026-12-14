import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  HeartPulse,
  Edit3,
  RotateCcw,
  Info,
  AlertTriangle,
  Loader2,
  RefreshCw,
  Stethoscope
} from 'lucide-react';
import {
  BREEDS_BY_TYPE,
  GENDERS,
  NEUTERING_OPTIONS,
  PLANNER_VACCINATION_STATUSES,
  REGION_OPTIONS,
  determineLifeStage
} from '../data/petHealthData';
import { fetchPetHealthNutritionPlan } from '../services/petHealthApi';
import PlannerPetProfileCard from '../components/health/PlannerPetProfileCard';
import VaccinationTimeline from '../components/health/VaccinationTimeline';
import NutritionPlanSection from '../components/health/NutritionPlanSection';
import PreventiveAndVetSection from '../components/health/PreventiveAndVetSection';

const INITIAL_FORM = {
  petName: '',
  petType: 'Dog',
  breed: '',
  customBreed: '',
  gender: 'Male',
  ageValue: '',
  ageUnit: 'years',
  weight: '',
  weightUnit: 'kg',
  neuteringStatus: 'Unknown',
  vaccinationStatus: 'Fully vaccinated',
  foodAllergies: '',
  region: 'India'
};

export default function PetHealthPage() {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [aiResponse, setAiResponse] = useState(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  const availableBreeds = BREEDS_BY_TYPE[formData.petType] || [];

  const lifeStageInfo = useMemo(
    () => determineLifeStage(formData.petType, formData.ageValue, formData.ageUnit),
    [formData.petType, formData.ageValue, formData.ageUnit]
  );

  const resolvedBreed =
    formData.breed === 'Other'
      ? formData.customBreed.trim()
      : formData.breed;

  // Changing pet type resets the breed selection immediately
  const handlePetTypeChange = (e) => {
    const newType = e.target.value;
    setFormData((prev) => ({
      ...prev,
      petType: newType,
      breed: '',
      customBreed: ''
    }));
    setErrors((prev) => ({ ...prev, breed: '', customBreed: '' }));
  };

  const handleFieldChange = (field, value) => {
    setFormData((prev) => {
      const updated = { ...prev, [field]: value };
      if (field === 'breed' && value !== 'Other') {
        updated.customBreed = '';
      }
      return updated;
    });
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};

    if (!formData.breed) {
      nextErrors.breed = 'Please select a breed.';
    } else if (formData.breed === 'Other' && !formData.customBreed.trim()) {
      nextErrors.customBreed = 'Please enter your pet’s breed.';
    }

    if (!formData.gender) {
      nextErrors.gender = 'Please select Male or Female.';
    }

    const ageNum = Number(formData.ageValue);
    if (formData.ageValue === '' || Number.isNaN(ageNum) || ageNum <= 0) {
      nextErrors.ageValue = 'Please enter a valid age greater than 0.';
    } else if (
      (formData.ageUnit === 'years' && ageNum > 30) ||
      (formData.ageUnit === 'months' && ageNum > 360)
    ) {
      nextErrors.ageValue = 'Please enter a realistic pet age.';
    }

    if (formData.weight !== '') {
      const weightNum = Number(formData.weight);
      if (Number.isNaN(weightNum) || weightNum <= 0 || weightNum > 250) {
        nextErrors.weight = 'Please enter a valid positive weight or leave it blank.';
      }
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const buildPayload = () => ({
    petName: formData.petName.trim() || `Your ${formData.petType}`,
    petType: formData.petType,
    breed: resolvedBreed,
    gender: formData.gender,
    ageValue: Number(formData.ageValue),
    ageUnit: formData.ageUnit,
    lifeStage: lifeStageInfo?.stage || 'Adult',
    weight: formData.weight ? Number(formData.weight) : null,
    weightUnit: formData.weightUnit,
    neuteringStatus: formData.neuteringStatus || 'Unknown',
    vaccinationStatus: formData.vaccinationStatus,
    foodAllergies: formData.foodAllergies.trim(),
    region: formData.region
  });

  const handleGeneratePlan = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setApiError('');

    try {
      const result = await fetchPetHealthNutritionPlan(buildPayload(), controller.signal);
      setAiResponse(result);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      if (err.name === 'AbortError') return;
      setApiError(
        err.message || 'Gemini AI is currently unavailable. Please check your API key and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerateAgain = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    setFormData(INITIAL_FORM);
    setErrors({});
    setApiError('');
    setAiResponse(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditInputs = () => {
    setAiResponse(null);
    setApiError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="health-page-container">
      {/* Header Banner */}
      <div className="pets-page-header">
        <div className="section-tag">
          <Sparkles size={15} /> Gemini AI Pet Wellness
        </div>
        <h1 className="section-heading">
          Pet Health & Nutrition Planner
        </h1>
        <p className="section-subtext">
          Generate a personalised vaccination roadmap, nutrition guide, and preventive care awareness plan for your dog, cat, or rabbit using Google Gemini AI.
        </p>

        <div className="planner-cross-link-wrap">
          <Link to="/health-check" className="planner-cross-link">
            <Stethoscope size={16} />
            <span>Need to check active symptoms? Open Symptom Assessment →</span>
          </Link>
        </div>
      </div>

      <div className="health-main-wrap">
        {/* Educational & Safety Notice */}
        <div className="health-disclaimer-banner" role="note">
          <Info size={20} className="health-disclaimer-icon" />
          <div>
            <strong>Educational Awareness Only — Not Medical Advice:</strong>{' '}
            This AI-powered tool provides educational information on pet vaccinations, nutrition, and preventive care. It does not diagnose diseases, prescribe medicines or dosages, or replace a qualified veterinarian.
          </div>
        </div>

        {/* LOADING STATE */}
        {isLoading ? (
          <div className="planner-loading-card" role="status" aria-live="polite">
            <div className="planner-loading-spinner">
              <Loader2 size={42} className="spin-icon" />
            </div>
            <h2>Generating Health & Nutrition Plan...</h2>
            <p>
              Gemini AI is building a personalised vaccination roadmap and feeding awareness guide for your{' '}
              <strong>{resolvedBreed || formData.petType}</strong>.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                if (abortControllerRef.current) abortControllerRef.current.abort();
                setIsLoading(false);
              }}
            >
              Cancel
            </button>
          </div>
        ) : aiResponse ? (
          /* AI RESULT DASHBOARD */
          <div className="planner-dashboard" aria-live="polite">
            <div className="health-results-topbar">
              <div>
                <h2 className="health-results-title">
                  {aiResponse.petProfile.petName}’s Health & Nutrition Plan
                </h2>
                <p className="health-results-subtitle">
                  Generated by Gemini ({aiResponse.modelUsed}) • {aiResponse.petProfile.petType} • {aiResponse.petProfile.breed} • {aiResponse.petProfile.lifeStage}
                </p>
              </div>
              <div className="health-results-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleEditInputs}
                >
                  <Edit3 size={16} /> Edit Inputs
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleGenerateAgain}
                >
                  <RotateCcw size={16} /> Generate Again
                </button>
              </div>
            </div>

            {aiResponse.plan?.safetyNotice && (
              <div className="planner-ai-safety-strip">
                <AlertTriangle size={18} />
                <span>{aiResponse.plan.safetyNotice}</span>
              </div>
            )}

            {/* 1. Pet Profile */}
            <PlannerPetProfileCard profile={aiResponse.petProfile} />

            {/* 2. Personalised Vaccination Roadmap */}
            <VaccinationTimeline
              roadmap={aiResponse.plan?.vaccinationRoadmap}
              petType={aiResponse.petProfile.petType}
              region={aiResponse.petProfile.region}
            />

            {/* 3. Nutrition Plan, Recommended Food Categories & Foods to Avoid */}
            <NutritionPlanSection nutrition={aiResponse.plan?.nutritionPlan} />

            {/* 4. Preventive Healthcare Tips & 5. General Veterinary Awareness */}
            <PreventiveAndVetSection
              preventive={aiResponse.plan?.preventiveHealthcare}
              vetRecommendations={aiResponse.plan?.veterinaryRecommendations}
            />

            <div className="health-bottom-actions">
              <button type="button" className="btn btn-secondary" onClick={handleEditInputs}>
                <Edit3 size={18} /> Edit Pet Information
              </button>
              <button type="button" className="btn btn-primary" onClick={handleGenerateAgain}>
                <RotateCcw size={18} /> Generate Again
              </button>
            </div>
          </div>
        ) : (
          /* CLEAN BEGINNER-FRIENDLY INPUT FORM */
          <form className="health-wizard-card" onSubmit={handleGeneratePlan} noValidate>
            <h2 className="health-step-heading">Enter Your Pet’s Information</h2>
            <p className="health-step-desc">
              Fill in your pet’s details below and click <strong>Generate Health Plan</strong> for personalised Gemini AI vaccination and nutrition guidance.
            </p>

            {/* Clear Error Banner when Gemini API fails */}
            {apiError && (
              <div className="planner-error-banner" role="alert">
                <div className="planner-error-content">
                  <AlertTriangle size={20} />
                  <div>
                    <strong>Gemini API Unavailable</strong>
                    <p>{apiError}</p>
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={handleGeneratePlan}
                >
                  <RefreshCw size={15} /> Retry
                </button>
              </div>
            )}

            {/* Row 1: Pet Type & Dynamic Breed */}
            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="planner-pet-type">
                  1. Pet Type <span className="req">*</span>
                </label>
                <select
                  id="planner-pet-type"
                  value={formData.petType}
                  onChange={handlePetTypeChange}
                >
                  <option value="Dog">Dog 🐶</option>
                  <option value="Cat">Cat 🐱</option>
                  <option value="Rabbit">Rabbit 🐰</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="planner-breed">
                  2. Breed ({formData.petType}) <span className="req">*</span>
                </label>
                <select
                  id="planner-breed"
                  value={formData.breed}
                  onChange={(e) => handleFieldChange('breed', e.target.value)}
                  className={errors.breed ? 'input-error' : ''}
                >
                  <option value="">-- Select {formData.petType} Breed --</option>
                  {availableBreeds.map((breed) => (
                    <option key={breed} value={breed}>
                      {breed}
                    </option>
                  ))}
                </select>
                {errors.breed && <span className="form-error">⚠️ {errors.breed}</span>}
              </div>
            </div>

            {formData.breed === 'Other' && (
              <div className="form-group">
                <label htmlFor="planner-custom-breed">
                  Custom Breed <span className="req">*</span>
                </label>
                <input
                  id="planner-custom-breed"
                  type="text"
                  placeholder={`Enter ${formData.petType} breed`}
                  value={formData.customBreed}
                  onChange={(e) => handleFieldChange('customBreed', e.target.value)}
                  className={errors.customBreed ? 'input-error' : ''}
                />
                {errors.customBreed && <span className="form-error">⚠️ {errors.customBreed}</span>}
              </div>
            )}

            {/* Row 2: Gender & Age */}
            <div className="form-group-row">
              <div className="form-group">
                <label>
                  3. Gender <span className="req">*</span>
                </label>
                <div className="health-pill-group">
                  {GENDERS.map((g) => (
                    <button
                      key={g}
                      type="button"
                      className={`health-choice-pill ${formData.gender === g ? 'selected' : ''}`}
                      onClick={() => handleFieldChange('gender', g)}
                    >
                      {g === 'Male' ? '♂ Male' : '♀ Female'}
                    </button>
                  ))}
                </div>
                {errors.gender && <span className="form-error">⚠️ {errors.gender}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="planner-age">
                  4. Age (Months or Years) <span className="req">*</span>
                </label>
                <div className="health-age-row">
                  <input
                    id="planner-age"
                    type="number"
                    min="1"
                    step="1"
                    placeholder={formData.ageUnit === 'months' ? 'e.g. 5' : 'e.g. 2'}
                    value={formData.ageValue}
                    onChange={(e) => handleFieldChange('ageValue', e.target.value)}
                    className={`health-age-input ${errors.ageValue ? 'input-error' : ''}`}
                  />
                  <div className="health-unit-toggle">
                    <button
                      type="button"
                      className={`health-choice-pill ${formData.ageUnit === 'months' ? 'selected' : ''}`}
                      onClick={() => handleFieldChange('ageUnit', 'months')}
                    >
                      Months
                    </button>
                    <button
                      type="button"
                      className={`health-choice-pill ${formData.ageUnit === 'years' ? 'selected' : ''}`}
                      onClick={() => handleFieldChange('ageUnit', 'years')}
                    >
                      Years
                    </button>
                  </div>
                </div>
                {errors.ageValue && <span className="form-error">⚠️ {errors.ageValue}</span>}
              </div>
            </div>

            {lifeStageInfo && (
              <div className="health-lifestage-badge" style={{ marginBottom: '20px', marginTop: '-4px' }}>
                <Sparkles size={17} />
                <div>
                  <strong>Detected Life Stage: {lifeStageInfo.stage}</strong>
                  <span>{lifeStageInfo.rangeNote}</span>
                </div>
              </div>
            )}

            {/* Row 3: Weight (Optional) & Neutering/Spaying Status */}
            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="planner-weight">
                  5. Weight <span className="health-optional-tag">(Optional)</span>
                </label>
                <div className="health-age-row">
                  <input
                    id="planner-weight"
                    type="number"
                    min="0.1"
                    step="0.1"
                    placeholder="e.g. 12"
                    value={formData.weight}
                    onChange={(e) => handleFieldChange('weight', e.target.value)}
                    className={`health-age-input ${errors.weight ? 'input-error' : ''}`}
                  />
                  <div className="health-unit-toggle">
                    <button
                      type="button"
                      className={`health-choice-pill ${formData.weightUnit === 'kg' ? 'selected' : ''}`}
                      onClick={() => handleFieldChange('weightUnit', 'kg')}
                    >
                      kg
                    </button>
                    <button
                      type="button"
                      className={`health-choice-pill ${formData.weightUnit === 'lbs' ? 'selected' : ''}`}
                      onClick={() => handleFieldChange('weightUnit', 'lbs')}
                    >
                      lbs
                    </button>
                  </div>
                </div>
                {errors.weight && <span className="form-error">⚠️ {errors.weight}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="planner-neutering">
                  6. Neutering / Spaying Status
                </label>
                <select
                  id="planner-neutering"
                  value={formData.neuteringStatus}
                  onChange={(e) => handleFieldChange('neuteringStatus', e.target.value)}
                >
                  {NEUTERING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 4: Vaccination Status & Food Allergies (Optional) */}
            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="planner-vaccination">
                  7. Vaccination Status <span className="req">*</span>
                </label>
                <select
                  id="planner-vaccination"
                  value={formData.vaccinationStatus}
                  onChange={(e) => handleFieldChange('vaccinationStatus', e.target.value)}
                >
                  {PLANNER_VACCINATION_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="planner-allergies">
                  8. Food Allergies <span className="health-optional-tag">(Optional)</span>
                </label>
                <input
                  id="planner-allergies"
                  type="text"
                  placeholder="e.g. Chicken, dairy, wheat, or none"
                  value={formData.foodAllergies}
                  onChange={(e) => handleFieldChange('foodAllergies', e.target.value)}
                />
              </div>
            </div>

            {/* Optional Pet Name & Region */}
            <div className="form-group-row">
              <div className="form-group">
                <label htmlFor="planner-pet-name">
                  Pet Name <span className="health-optional-tag">(Optional)</span>
                </label>
                <input
                  id="planner-pet-name"
                  type="text"
                  placeholder="e.g. Bruno, Luna, or Snowy"
                  value={formData.petName}
                  onChange={(e) => handleFieldChange('petName', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="planner-region">
                  Region <span className="health-optional-tag">(For regional vaccine awareness)</span>
                </label>
                <select
                  id="planner-region"
                  value={formData.region}
                  onChange={(e) => handleFieldChange('region', e.target.value)}
                >
                  {REGION_OPTIONS.filter((r) => r !== 'Other').map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="planner-pre-submit-note">
              <HeartPulse size={18} />
              <span>
                Your information will be sent directly to Google Gemini AI to generate personalised educational vaccination and nutrition guidance. Always consult a qualified veterinarian before changing vaccines or diet.
              </span>
            </div>

            <div className="health-wizard-nav" style={{ justifyContent: 'flex-end' }}>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isLoading}
              >
                <Sparkles size={18} /> Generate Health Plan
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
