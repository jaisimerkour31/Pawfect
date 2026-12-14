import React from 'react';
import { PawPrint } from 'lucide-react';

export default function PlannerPetProfileCard({ profile }) {
  if (!profile) return null;

  return (
    <section className="planner-dashboard-section">
      <div className="planner-section-header">
        <div className="health-card-icon">
          <PawPrint size={22} />
        </div>
        <div>
          <h3>1. Pet Profile</h3>
          <p>Summary of the details used to tailor your AI roadmap</p>
        </div>
      </div>

      <div className="planner-profile-grid">
        <div className="planner-profile-stat">
          <span>Pet Name</span>
          <strong>{profile.petName}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Pet Type</span>
          <strong>{profile.petType}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Breed</span>
          <strong>{profile.breed}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Gender</span>
          <strong>{profile.gender}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Age</span>
          <strong>{profile.ageDisplay}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Life Stage</span>
          <strong>{profile.lifeStage}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Weight</span>
          <strong>{profile.weightDisplay}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Neutered / Spayed</span>
          <strong>{profile.neuteringStatus}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Vaccination Status</span>
          <strong>{profile.vaccinationStatus}</strong>
        </div>
        <div className="planner-profile-stat">
          <span>Country / Region</span>
          <strong>{profile.region}</strong>
        </div>
        <div className="planner-profile-stat planner-profile-wide">
          <span>Existing Medical Conditions</span>
          <strong>{profile.medicalConditions}</strong>
        </div>
        <div className="planner-profile-stat planner-profile-wide">
          <span>Known Food Allergies</span>
          <strong>{profile.foodAllergies}</strong>
        </div>
        <div className="planner-profile-stat planner-profile-wide">
          <span>Current Diet</span>
          <strong>{profile.currentDiet}</strong>
        </div>
      </div>
    </section>
  );
}
