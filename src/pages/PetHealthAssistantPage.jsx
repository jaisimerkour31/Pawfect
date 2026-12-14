import React, { useState, useMemo, useEffect } from 'react';
import {
  HeartPulse,
  Stethoscope,
  AlertTriangle,
  ClipboardList,
  Syringe,
  ShieldCheck,
  Sparkles,
  RotateCcw,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Edit3,
  Info,
  Clock,
  History,
  Trash2
} from 'lucide-react';
import {
  PET_TYPES,
  BREEDS_BY_TYPE,
  GENDERS,
  NEUTERING_OPTIONS,
  SYMPTOMS_BY_TYPE,
  EMERGENCY_SIGNS,
  DURATION_OPTIONS,
  EATING_OPTIONS,
  WATER_OPTIONS,
  ACTIVITY_OPTIONS,
  VACCINATION_OPTIONS,
  determineLifeStage
} from '../data/petHealthData';
import { generateHealthAssessment } from '../utils/healthAssessmentEngine';

const STORAGE_KEY = 'pawfect_health_history';

const INITIAL_FORM = {
  petType: 'Dog',
  breed: '',
  customBreed: '',
  gender: '',
  neuteringStatus: '',
  ageValue: '',
  ageUnit: 'years',
  symptoms: [],
  emergencySigns: [],
  duration: '1_2_days',
  eatingHabits: 'Normal',
  waterIntake: 'Normal',
  activityLevel: 'Normal',
  vaccinationStatus: 'Completed',
  previousConditions: ''
};

const STEPS = [
  { id: 1, title: 'Pet Profile' },
  { id: 2, title: 'Symptoms' },
  { id: 3, title: 'Daily Habits' },
  { id: 4, title: 'Review' }
];

export default function PetHealthAssistantPage() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [assessmentResult, setAssessmentResult] = useState(null);
  const [history, setHistory] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch {
      // Ignore storage quota / private mode errors gracefully
    }
  }, [history]);

  const lifeStage = useMemo(
    () => determineLifeStage(formData.petType, formData.ageValue, formData.ageUnit),
    [formData.petType, formData.ageValue, formData.ageUnit]
  );

  const availableBreeds = BREEDS_BY_TYPE[formData.petType] || [];
  const availableSymptoms = SYMPTOMS_BY_TYPE[formData.petType] || [];

  // Live emergency check during form filling
  const hasLiveEmergency = useMemo(() => {
    if (formData.emergencySigns.length > 0) return true;
    if (
      formData.petType === 'Rabbit' &&
      (formData.symptoms.includes('Loss of appetite') ||
        formData.symptoms.includes('Reduced or no droppings') ||
        formData.symptoms.includes('Abnormal breathing') ||
        formData.eatingHabits === 'Reduced')
    ) {
      return true;
    }
    if (formData.petType === 'Cat' && formData.symptoms.includes('Difficulty urinating')) {
      return true;
    }
    return false;
  }, [formData]);

  // Reset breed & symptoms cleanly whenever animal type changes
  const handlePetTypeChange = (newType) => {
    setFormData((prev) => ({
      ...prev,
      petType: newType,
      breed: '',
      customBreed: '',
      symptoms: []
    }));
    setErrors((prev) => ({ ...prev, petType: '', breed: '', customBreed: '' }));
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

  const toggleArrayItem = (field, itemValue) => {
    setFormData((prev) => {
      const current = prev[field];
      const exists = current.includes(itemValue);
      return {
        ...prev,
        [field]: exists ? current.filter((i) => i !== itemValue) : [...current, itemValue]
      };
    });
  };

  const validateStep = (targetStep) => {
    const newErrors = {};

    if (targetStep === 1) {
      if (!formData.petType) {
        newErrors.petType = 'Please select your pet type.';
      }
      if (!formData.breed) {
        newErrors.breed = 'Please select a breed (or choose Mixed Breed / Other).';
      }
      if (formData.breed === 'Other' && !formData.customBreed.trim()) {
        newErrors.customBreed = 'Please enter your pet’s breed.';
      }
      if (!formData.gender) {
        newErrors.gender = 'Please select your pet’s gender.';
      }
      const numAge = Number(formData.ageValue);
      if (formData.ageValue === '' || Number.isNaN(numAge) || numAge <= 0) {
        newErrors.ageValue = 'Please enter a valid age greater than 0.';
      } else if (
        (formData.ageUnit === 'years' && numAge > 30) ||
        (formData.ageUnit === 'months' && numAge > 360)
      ) {
        newErrors.ageValue = 'Please check the age entered.';
      }
    }

    if (targetStep === 2) {
      if (!formData.duration) {
        newErrors.duration = 'Please select how long these signs have been noticed.';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep((prev) => Math.min(4, prev + 1));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleBack = () => {
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmitAssessment = () => {
    if (!validateStep(1) || !validateStep(2)) {
      setStep(1);
      return;
    }

    const result = generateHealthAssessment(formData);
    setAssessmentResult(result);

    // Save compact entry to localStorage history (keep latest 5)
    const entry = {
      id: Date.now(),
      formData: { ...formData },
      summary: {
        petType: formData.petType,
        breed: result.profileSummary.breed,
        ageDisplay: result.profileSummary.ageDisplay,
        lifeStage: result.profileSummary.lifeStage?.shortLabel || '',
        symptomsCount: formData.symptoms.length,
        urgency: result.vetConsultation.urgency,
        createdAt: new Date().toLocaleDateString()
      }
    };
    setHistory((prev) => [entry, ...prev].slice(0, 5));

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRestart = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
    setAssessmentResult(null);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditFromResult = (targetStep = 1) => {
    setAssessmentResult(null);
    setStep(targetStep);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleLoadHistory = (entry) => {
    setFormData(entry.formData);
    const result = generateHealthAssessment(entry.formData);
    setAssessmentResult(result);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = () => {
    setHistory([]);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const displayBreed =
    formData.breed === 'Other'
      ? formData.customBreed.trim() || 'Other'
      : formData.breed || 'Not selected';

  return (
    <div className="health-page-container">
      {/* Page Header */}
      <div className="pets-page-header">
        <div className="section-tag">
          <HeartPulse size={15} /> Educational Wellness Guide
        </div>
        <h1 className="section-heading">
          Pet Health Assistant
        </h1>
        <p className="section-subtext">
          Understand possible health concerns, safe care precautions, and age-appropriate vaccination guidance for your dog, cat, or rabbit.
        </p>
      </div>

      <div className="health-main-wrap">
        {/* Educational Disclaimer Banner */}
        <div className="health-disclaimer-banner" role="note">
          <Info size={20} className="health-disclaimer-icon" />
          <div>
            <strong>Educational Awareness Only — Not a Medical Diagnosis:</strong>{' '}
            This curated guide helps pet owners recognize warning signs and prepare for a veterinary visit. It does not diagnose diseases, prescribe medicines or dosages, or replace a qualified veterinarian.
          </div>
        </div>

        {/* ================================================================= */}
        {/* RESULTS VIEW                                                      */}
        {/* ================================================================= */}
        {assessmentResult ? (
          <div className="health-results-wrapper" aria-live="polite">
            {/* Top Action Bar */}
            <div className="health-results-topbar">
              <div>
                <h2 className="health-results-title">
                  Health Awareness Summary for Your {assessmentResult.profileSummary.petType}
                </h2>
                <p className="health-results-subtitle">
                  {assessmentResult.profileSummary.breed} • {assessmentResult.profileSummary.ageDisplay} ({assessmentResult.profileSummary.lifeStage?.stage}) • {assessmentResult.profileSummary.gender}
                </p>
              </div>
              <div className="health-results-actions">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleEditFromResult(1)}
                >
                  <Edit3 size={16} /> Edit Answers
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={handleRestart}
                >
                  <RotateCcw size={16} /> Restart Assessment
                </button>
              </div>
            </div>

            {/* Prominent Emergency Warning Banner */}
            {assessmentResult.emergencyWarnings.length > 0 && (
              <div className="health-emergency-alert" role="alert">
                <div className="health-emergency-header">
                  <AlertTriangle size={26} />
                  <div>
                    <h3>
                      {assessmentResult.isEmergency
                        ? 'Immediate Veterinary Attention Recommended'
                        : 'Urgent Veterinary Caution'}
                    </h3>
                    <p>
                      One or more selected signs indicate a potentially serious or time-sensitive situation. Do not delay emergency care or attempt home medication.
                    </p>
                  </div>
                </div>
                <ul className="health-emergency-list">
                  {assessmentResult.emergencyWarnings.map((warn, idx) => (
                    <li key={idx}>
                      <strong>{warn.title}:</strong> {warn.message}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Entered Information Review Strip */}
            <div className="health-review-strip">
              <div className="health-review-strip-head">
                <span>Your Entered Details</span>
                <button
                  type="button"
                  className="health-inline-edit"
                  onClick={() => handleEditFromResult(4)}
                >
                  Review / Edit
                </button>
              </div>
              <div className="health-review-pills">
                <span><strong>Pet:</strong> {assessmentResult.profileSummary.petType}</span>
                <span><strong>Breed:</strong> {assessmentResult.profileSummary.breed}</span>
                <span><strong>Age:</strong> {assessmentResult.profileSummary.ageDisplay} ({assessmentResult.profileSummary.lifeStage?.shortLabel})</span>
                <span><strong>Gender:</strong> {assessmentResult.profileSummary.gender}</span>
                <span><strong>Neutered/Spayed:</strong> {assessmentResult.profileSummary.neuteringStatus}</span>
                <span><strong>Duration:</strong> {assessmentResult.profileSummary.durationLabel}</span>
                <span><strong>Eating:</strong> {assessmentResult.profileSummary.eatingHabits}</span>
                <span><strong>Water:</strong> {assessmentResult.profileSummary.waterIntake}</span>
                <span><strong>Activity:</strong> {assessmentResult.profileSummary.activityLevel}</span>
                <span><strong>Vaccines:</strong> {assessmentResult.profileSummary.vaccinationStatus}</span>
              </div>
              {assessmentResult.profileSummary.symptoms.length > 0 && (
                <div className="health-review-symptoms">
                  <strong>Selected Symptoms:</strong>{' '}
                  {assessmentResult.profileSummary.symptoms.join(', ')}
                </div>
              )}
            </div>

            {/* 5 Structured Result Cards */}
            <div className="health-cards-grid">
              {/* Card 1: Possible Health Concerns */}
              <section className="health-result-card health-card-full">
                <div className="health-card-header">
                  <div className="health-card-icon"><Stethoscope size={22} /></div>
                  <div>
                    <h3>1. Possible Health Concerns</h3>
                    <p>Educational possibilities based on species, age, profile, and selected symptoms — not a confirmed diagnosis.</p>
                  </div>
                </div>

                <div className="health-card-body">
                  {/* Combined Insights */}
                  <div className="health-subblock">
                    <h4>Overall Pattern Awareness</h4>
                    <ul className="health-bullet-list">
                      {assessmentResult.possibleHealthConcerns.combinedConcerns.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {/* Individual Symptom Explanations */}
                  {assessmentResult.possibleHealthConcerns.symptomExplanations.length > 0 ? (
                    <div className="health-subblock">
                      <h4>Simple Explanation of Selected Symptoms</h4>
                      <div className="health-symptom-explain-grid">
                        {assessmentResult.possibleHealthConcerns.symptomExplanations.map((item) => (
                          <div key={item.symptom} className="health-symptom-explain-box">
                            <h5>{item.symptom}</h5>
                            <p className="health-explain-text">{item.explanation}</p>
                            <p className="health-concerns-label">Possible areas a vet may check:</p>
                            <ul>
                              {item.concerns.map((c, idx) => (
                                <li key={idx}>{c}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="health-subblock">
                      <p className="health-muted-note">
                        No acute symptoms were selected. Use the preventive care and wellness guidance below to keep your companion healthy.
                      </p>
                    </div>
                  )}

                  {/* Breed, Gender & Neutering Profile Notes */}
                  {assessmentResult.possibleHealthConcerns.profileNotes.length > 0 && (
                    <div className="health-subblock">
                      <h4>Breed, Age & Profile Awareness</h4>
                      <div className="health-profile-notes">
                        {assessmentResult.possibleHealthConcerns.profileNotes.map((note, idx) => (
                          <div key={idx} className="health-profile-note-item">
                            <h5>{note.title}</h5>
                            <p>{note.detail}</p>
                            <p className="health-tip-line">
                              <strong>Helpful habit:</strong> {note.tip}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Card 2: Recommended Next Steps */}
              <section className="health-result-card">
                <div className="health-card-header">
                  <div className="health-card-icon"><ClipboardList size={22} /></div>
                  <div>
                    <h3>2. Recommended Next Steps</h3>
                    <p>Practical actions to take right now</p>
                  </div>
                </div>
                <div className="health-card-body">
                  <ul className="health-step-list">
                    {assessmentResult.recommendedNextSteps.map((stepText, idx) => (
                      <li key={idx}>
                        <span className="health-step-num">{idx + 1}</span>
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </section>

              {/* Card 3: Veterinary Consultation */}
              <section className="health-result-card">
                <div className="health-card-header">
                  <div className="health-card-icon"><ShieldCheck size={22} /></div>
                  <div>
                    <h3>3. Veterinary Consultation</h3>
                    <p>Guidance on seeking professional care</p>
                  </div>
                </div>
                <div className="health-card-body">
                  <div
                    className={`health-urgency-badge ${
                      assessmentResult.isEmergency
                        ? 'urgency-emergency'
                        : assessmentResult.isUrgentSameDay
                        ? 'urgency-urgent'
                        : assessmentResult.vetConsultation.recommended
                        ? 'urgency-prompt'
                        : 'urgency-routine'
                    }`}
                  >
                    {assessmentResult.vetConsultation.urgency}
                  </div>
                  <p className="health-vet-summary">
                    {assessmentResult.vetConsultation.summary}
                  </p>

                  <div className="health-subblock">
                    <h4>What to Share With Your Veterinarian</h4>
                    <ul className="health-bullet-list">
                      {assessmentResult.vetConsultation.vetShareChecklist.map((item, idx) => (
                        <li key={idx}>{item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </section>

              {/* Card 4: Vaccination & Preventive Care */}
              <section className="health-result-card health-card-full">
                <div className="health-card-header">
                  <div className="health-card-icon"><Syringe size={22} /></div>
                  <div>
                    <h3>4. Vaccination & Preventive Care</h3>
                    <p>
                      Tailored for {assessmentResult.vaccinationAndPreventiveCare.petType} •{' '}
                      {assessmentResult.vaccinationAndPreventiveCare.lifeStageLabel} • Status:{' '}
                      {assessmentResult.vaccinationAndPreventiveCare.vaccinationStatus}
                    </p>
                  </div>
                </div>

                <div className="health-card-body">
                  <div
                    className={`health-vaccine-status-box status-${assessmentResult.vaccinationAndPreventiveCare.vaccinationStatus.toLowerCase()}`}
                  >
                    <strong>
                      Vaccination Status: {assessmentResult.vaccinationAndPreventiveCare.vaccinationStatus}
                    </strong>
                    <p>{assessmentResult.vaccinationAndPreventiveCare.statusGuidance}</p>
                  </div>

                  {assessmentResult.vaccinationAndPreventiveCare.regionalRabbitNote && (
                    <div className="health-rabbit-regional-note">
                      <AlertTriangle size={18} />
                      <span>{assessmentResult.vaccinationAndPreventiveCare.regionalRabbitNote}</span>
                    </div>
                  )}

                  <div className="health-vaccine-columns">
                    <div className="health-subblock">
                      <h4>{assessmentResult.vaccinationAndPreventiveCare.seriesTitle}</h4>
                      <p className="health-explain-text">
                        {assessmentResult.vaccinationAndPreventiveCare.scheduleSummary}
                      </p>

                      <h4 style={{ marginTop: '16px' }}>Core & Recommended Vaccinations</h4>
                      <ul className="health-bullet-list">
                        {assessmentResult.vaccinationAndPreventiveCare.coreVaccines.map((v, idx) => (
                          <li key={idx}>{v}</li>
                        ))}
                        {assessmentResult.vaccinationAndPreventiveCare.lifestyleVaccines.map((v, idx) => (
                          <li key={`life-${idx}`}>{v}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="health-subblock">
                      <h4>Ongoing Preventive Care Pillars</h4>
                      <div className="health-preventive-grid">
                        {assessmentResult.vaccinationAndPreventiveCare.preventiveItems.map((item) => (
                          <div key={item.label} className="health-preventive-item">
                            <h5>{item.label}</h5>
                            <p>{item.text}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <p className="health-schedule-disclaimer">
                    ℹ️ {assessmentResult.vaccinationAndPreventiveCare.scheduleDisclaimer}
                  </p>
                </div>
              </section>

              {/* Card 5: General Care Tips */}
              <section className="health-result-card health-card-full">
                <div className="health-card-header">
                  <div className="health-card-icon"><Sparkles size={22} /></div>
                  <div>
                    <h3>5. General Care Tips</h3>
                    <p>Safe-care precautions while observing or awaiting your vet visit</p>
                  </div>
                </div>
                <div className="health-card-body">
                  <ul className="health-bullet-list health-care-grid">
                    {assessmentResult.generalCareTips.map((tip, idx) => (
                      <li key={idx}>{tip}</li>
                    ))}
                  </ul>
                </div>
              </section>
            </div>

            {/* Bottom Restart CTA */}
            <div className="health-bottom-actions">
              <button type="button" className="btn btn-secondary" onClick={() => handleEditFromResult(4)}>
                <Edit3 size={18} /> Review Entered Information
              </button>
              <button type="button" className="btn btn-primary" onClick={handleRestart}>
                <RotateCcw size={18} /> Start New Assessment
              </button>
            </div>
          </div>
        ) : (
          /* ================================================================= */
          /* MULTI-STEP ASSESSMENT WIZARD                                      */
          /* ================================================================= */
          <div className="health-wizard-card">
            {/* Progress Stepper */}
            <div className="health-stepper" aria-label="Assessment progress">
              {STEPS.map((s) => {
                const isDone = step > s.id;
                const isCurrent = step === s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    className={`health-step-item ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}
                    onClick={() => {
                      if (s.id < step) setStep(s.id);
                    }}
                    disabled={s.id > step}
                  >
                    <span className="health-step-circle">
                      {isDone ? <CheckCircle2 size={16} /> : s.id}
                    </span>
                    <span className="health-step-label">{s.title}</span>
                  </button>
                );
              })}
            </div>

            {/* STEP 1: PET PROFILE */}
            {step === 1 && (
              <div className="health-step-panel">
                <h2 className="health-step-heading">Step 1: Tell Us About Your Pet</h2>
                <p className="health-step-desc">
                  Select your pet’s species, breed, age, and basic details so we can show species-accurate guidance.
                </p>

                {/* Pet Type */}
                <div className="health-field-block">
                  <label className="health-field-label">
                    Pet Type <span className="req">*</span>
                  </label>
                  <div className="health-pet-type-grid">
                    {PET_TYPES.map((pet) => (
                      <button
                        key={pet.value}
                        type="button"
                        className={`health-type-card ${formData.petType === pet.value ? 'selected' : ''}`}
                        onClick={() => handlePetTypeChange(pet.value)}
                      >
                        <span className="health-type-emoji">{pet.emoji}</span>
                        <strong>{pet.label}</strong>
                        <span>{pet.subtitle}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Breed & Custom Breed */}
                <div className="form-group-row">
                  <div className="form-group">
                    <label htmlFor="pet-breed">
                      Breed ({formData.petType}) <span className="req">*</span>
                    </label>
                    <select
                      id="pet-breed"
                      value={formData.breed}
                      onChange={(e) => handleFieldChange('breed', e.target.value)}
                      className={errors.breed ? 'input-error' : ''}
                    >
                      <option value="">-- Select {formData.petType} Breed --</option>
                      {availableBreeds.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                    </select>
                    {errors.breed && <span className="form-error">⚠️ {errors.breed}</span>}
                  </div>

                  {formData.breed === 'Other' && (
                    <div className="form-group">
                      <label htmlFor="custom-breed">
                        Enter Custom Breed <span className="req">*</span>
                      </label>
                      <input
                        id="custom-breed"
                        type="text"
                        placeholder={`e.g. Custom ${formData.petType} breed`}
                        value={formData.customBreed}
                        onChange={(e) => handleFieldChange('customBreed', e.target.value)}
                        className={errors.customBreed ? 'input-error' : ''}
                      />
                      {errors.customBreed && <span className="form-error">⚠️ {errors.customBreed}</span>}
                    </div>
                  )}
                </div>

                {/* Gender & Neutering Status */}
                <div className="form-group-row">
                  <div className="form-group">
                    <label>
                      Gender <span className="req">*</span>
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
                    <label htmlFor="neutering-status">
                      Neutering / Spaying Status <span className="health-optional-tag">(Optional)</span>
                    </label>
                    <select
                      id="neutering-status"
                      value={formData.neuteringStatus}
                      onChange={(e) => handleFieldChange('neuteringStatus', e.target.value)}
                    >
                      <option value="">Prefer not to say / Skip</option>
                      {NEUTERING_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Age & Automatic Life Stage */}
                <div className="health-field-block">
                  <label htmlFor="pet-age" className="health-field-label">
                    Pet’s Age <span className="req">*</span>
                  </label>
                  <div className="health-age-row">
                    <input
                      id="pet-age"
                      type="number"
                      min="1"
                      step="1"
                      placeholder={formData.ageUnit === 'months' ? 'e.g. 4' : 'e.g. 2'}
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

                  {lifeStage && (
                    <div className="health-lifestage-badge">
                      <Sparkles size={17} />
                      <div>
                        <strong>Detected Life Stage: {lifeStage.stage}</strong>
                        <span>{lifeStage.rangeNote}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* STEP 2: SYMPTOMS & DURATION */}
            {step === 2 && (
              <div className="health-step-panel">
                <h2 className="health-step-heading">
                  Step 2: Select Observed Symptoms ({formData.petType})
                </h2>
                <p className="health-step-desc">
                  Choose all signs you have noticed recently. You can select multiple symptoms, or leave symptoms unchecked if you only want preventive care guidance.
                </p>

                {/* Emergency Red-Flag Check */}
                <div className="health-emergency-selector">
                  <div className="health-emergency-selector-head">
                    <AlertTriangle size={20} />
                    <div>
                      <h4>Serious Emergency Warning Signs (Check if ANY apply)</h4>
                      <p>If your pet shows any of these signs, seek emergency veterinary care immediately.</p>
                    </div>
                  </div>
                  <div className="health-checkbox-grid">
                    {EMERGENCY_SIGNS.map((sign) => {
                      const checked = formData.emergencySigns.includes(sign.id);
                      return (
                        <button
                          key={sign.id}
                          type="button"
                          className={`health-symptom-chip emergency-chip ${checked ? 'selected' : ''}`}
                          onClick={() => toggleArrayItem('emergencySigns', sign.id)}
                        >
                          <span className="chip-check">{checked ? '✓' : '+'}</span>
                          <span>{sign.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Live Emergency Warning Banner if triggered */}
                {hasLiveEmergency && (
                  <div className="health-live-warning" role="alert">
                    <AlertTriangle size={20} />
                    <div>
                      <strong>Urgent Veterinary Warning Detected:</strong>{' '}
                      {formData.petType === 'Rabbit' &&
                      (formData.symptoms.includes('Loss of appetite') ||
                        formData.symptoms.includes('Reduced or no droppings'))
                        ? 'For rabbits, not eating or reduced/absent droppings can indicate dangerous GI stasis. Please contact a rabbit-savvy veterinarian immediately.'
                        : 'You selected a serious warning sign. Do not wait—contact an emergency or same-day veterinarian right away.'}
                    </div>
                  </div>
                )}

                {/* Species-Specific Symptoms */}
                <div className="health-field-block">
                  <label className="health-field-label">
                    {formData.petType} Symptoms (Select all that apply)
                  </label>
                  <div className="health-symptoms-grid">
                    {availableSymptoms.map((sym) => {
                      const selected = formData.symptoms.includes(sym.id);
                      return (
                        <button
                          key={sym.id}
                          type="button"
                          className={`health-symptom-chip ${selected ? 'selected' : ''}`}
                          onClick={() => toggleArrayItem('symptoms', sym.id)}
                        >
                          <span className="chip-check">{selected ? '✓' : '+'}</span>
                          <span>{sym.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Duration */}
                <div className="health-field-block">
                  <label className="health-field-label">
                    <Clock size={16} /> Duration of Symptoms <span className="req">*</span>
                  </label>
                  <div className="health-pill-group">
                    {DURATION_OPTIONS.map((dur) => (
                      <button
                        key={dur.value}
                        type="button"
                        className={`health-choice-pill ${formData.duration === dur.value ? 'selected' : ''}`}
                        onClick={() => handleFieldChange('duration', dur.value)}
                      >
                        {dur.label}
                      </button>
                    ))}
                  </div>
                  {errors.duration && <span className="form-error">⚠️ {errors.duration}</span>}
                </div>
              </div>
            )}

            {/* STEP 3: HABITS, VACCINATION & MEDICAL HISTORY */}
            {step === 3 && (
              <div className="health-step-panel">
                <h2 className="health-step-heading">Step 3: Daily Habits & Preventive History</h2>
                <p className="health-step-desc">
                  Appetite, hydration, activity, and vaccination history help tailor your awareness summary and preventive care guide.
                </p>

                <div className="health-habits-grid">
                  <div className="health-field-block">
                    <label className="health-field-label">Eating Habits</label>
                    <div className="health-pill-group">
                      {EATING_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`health-choice-pill ${formData.eatingHabits === opt ? 'selected' : ''}`}
                          onClick={() => handleFieldChange('eatingHabits', opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="health-field-block">
                    <label className="health-field-label">Water Intake</label>
                    <div className="health-pill-group">
                      {WATER_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`health-choice-pill ${formData.waterIntake === opt ? 'selected' : ''}`}
                          onClick={() => handleFieldChange('waterIntake', opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="health-field-block">
                    <label className="health-field-label">Activity Level</label>
                    <div className="health-pill-group">
                      {ACTIVITY_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`health-choice-pill ${formData.activityLevel === opt ? 'selected' : ''}`}
                          onClick={() => handleFieldChange('activityLevel', opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="health-field-block">
                    <label className="health-field-label">Vaccination Status</label>
                    <div className="health-pill-group">
                      {VACCINATION_OPTIONS.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          className={`health-choice-pill ${formData.vaccinationStatus === opt ? 'selected' : ''}`}
                          onClick={() => handleFieldChange('vaccinationStatus', opt)}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '12px' }}>
                  <label htmlFor="previous-conditions">
                    Previous Medical Conditions <span className="health-optional-tag">(Optional)</span>
                  </label>
                  <textarea
                    id="previous-conditions"
                    rows={3}
                    placeholder="e.g. Past ear infections, sensitive stomach, allergies, or none..."
                    value={formData.previousConditions}
                    onChange={(e) => handleFieldChange('previousConditions', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* STEP 4: REVIEW ENTERED INFORMATION */}
            {step === 4 && (
              <div className="health-step-panel">
                <h2 className="health-step-heading">Step 4: Review Your Information</h2>
                <p className="health-step-desc">
                  Confirm the details below before viewing your tailored health & preventive care awareness summary.
                </p>

                <div className="health-review-grid">
                  <div className="health-review-box">
                    <div className="health-review-box-head">
                      <h4>Pet Profile</h4>
                      <button type="button" className="health-inline-edit" onClick={() => setStep(1)}>
                        Edit
                      </button>
                    </div>
                    <ul>
                      <li><strong>Pet Type:</strong> {formData.petType}</li>
                      <li><strong>Breed:</strong> {displayBreed}</li>
                      <li><strong>Gender:</strong> {formData.gender}</li>
                      <li><strong>Neutered / Spayed:</strong> {formData.neuteringStatus || 'Not specified'}</li>
                      <li><strong>Age:</strong> {formData.ageValue} {formData.ageUnit}</li>
                      <li><strong>Life Stage:</strong> {lifeStage?.stage || 'Unknown'}</li>
                    </ul>
                  </div>

                  <div className="health-review-box">
                    <div className="health-review-box-head">
                      <h4>Symptoms & Duration</h4>
                      <button type="button" className="health-inline-edit" onClick={() => setStep(2)}>
                        Edit
                      </button>
                    </div>
                    <ul>
                      <li>
                        <strong>Symptoms:</strong>{' '}
                        {formData.symptoms.length > 0
                          ? formData.symptoms.join(', ')
                          : 'None selected (Preventive wellness check)'}
                      </li>
                      <li>
                        <strong>Emergency Signs:</strong>{' '}
                        {formData.emergencySigns.length > 0
                          ? `${formData.emergencySigns.length} urgent sign(s) checked`
                          : 'None checked'}
                      </li>
                      <li>
                        <strong>Duration:</strong>{' '}
                        {DURATION_OPTIONS.find((d) => d.value === formData.duration)?.label}
                      </li>
                    </ul>
                  </div>

                  <div className="health-review-box">
                    <div className="health-review-box-head">
                      <h4>Daily Habits & History</h4>
                      <button type="button" className="health-inline-edit" onClick={() => setStep(3)}>
                        Edit
                      </button>
                    </div>
                    <ul>
                      <li><strong>Eating Habits:</strong> {formData.eatingHabits}</li>
                      <li><strong>Water Intake:</strong> {formData.waterIntake}</li>
                      <li><strong>Activity Level:</strong> {formData.activityLevel}</li>
                      <li><strong>Vaccination Status:</strong> {formData.vaccinationStatus}</li>
                      <li>
                        <strong>Previous Conditions:</strong>{' '}
                        {formData.previousConditions.trim() || 'None reported'}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Wizard Footer Navigation */}
            <div className="health-wizard-nav">
              {step > 1 ? (
                <button type="button" className="btn btn-secondary" onClick={handleBack}>
                  <ArrowLeft size={18} /> Previous Step
                </button>
              ) : (
                <div />
              )}

              {step < 4 ? (
                <button type="button" className="btn btn-primary" onClick={handleNext}>
                  Continue <ArrowRight size={18} />
                </button>
              ) : (
                <button type="button" className="btn btn-primary" onClick={handleSubmitAssessment}>
                  <HeartPulse size={18} /> View Health Assessment
                </button>
              )}
            </div>
          </div>
        )}

        {/* Saved Local Assessment History */}
        {history.length > 0 && (
          <section className="health-history-section">
            <div className="health-history-head">
              <h3>
                <History size={18} /> Recent Local Assessments
              </h3>
              <button type="button" className="health-inline-edit" onClick={handleClearHistory}>
                <Trash2 size={14} /> Clear History
              </button>
            </div>
            <div className="health-history-grid">
              {history.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className="health-history-card"
                  onClick={() => handleLoadHistory(item)}
                >
                  <div className="health-history-top">
                    <strong>
                      {item.summary.petType} • {item.summary.breed}
                    </strong>
                    <span>{item.summary.createdAt}</span>
                  </div>
                  <p>
                    {item.summary.ageDisplay} ({item.summary.lifeStage}) •{' '}
                    {item.summary.symptomsCount} symptom(s)
                  </p>
                  <span className="health-history-urgency">{item.summary.urgency}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
