import React from 'react';
import { ShieldCheck, Stethoscope } from 'lucide-react';

export default function PreventiveAndVetSection({ preventive, vetRecommendations }) {
  if (!preventive && !vetRecommendations) return null;

  return (
    <div className="planner-two-col-sections">
      {/* 4. Preventive Healthcare */}
      {preventive && (
        <section className="planner-dashboard-section">
          <div className="planner-section-header">
            <div className="health-card-icon">
              <ShieldCheck size={22} />
            </div>
            <div>
              <h3>4. Preventive Healthcare</h3>
              <p>Ongoing wellness habits to keep your companion thriving</p>
            </div>
          </div>

          <div className="health-preventive-grid">
            <div className="health-preventive-item">
              <h5>Deworming Awareness</h5>
              <p>{preventive.dewormingAwareness}</p>
            </div>
            <div className="health-preventive-item">
              <h5>Dental Care</h5>
              <p>{preventive.dentalCare}</p>
            </div>
            <div className="health-preventive-item">
              <h5>Grooming</h5>
              <p>{preventive.grooming}</p>
            </div>
            <div className="health-preventive-item">
              <h5>Parasite Prevention</h5>
              <p>{preventive.parasitePrevention}</p>
            </div>
            <div className="health-preventive-item">
              <h5>Regular Veterinary Checkups</h5>
              <p>{preventive.regularCheckups}</p>
            </div>
          </div>
        </section>
      )}

      {/* 5. Veterinary Recommendations */}
      {vetRecommendations && (
        <section className="planner-dashboard-section">
          <div className="planner-section-header">
            <div className="health-card-icon">
              <Stethoscope size={22} />
            </div>
            <div>
              <h3>5. Veterinary Recommendations</h3>
              <p>Key points & missing details to confirm with your vet</p>
            </div>
          </div>

          <div className="planner-vet-recs-body">
            <div>
              <h4>Important Points to Discuss</h4>
              <ul className="health-bullet-list">
                {(vetRecommendations.discussionPoints || []).map((pt, idx) => (
                  <li key={idx}>{pt}</li>
                ))}
              </ul>
            </div>

            <div>
              <h4>Missing or Uncertain Information to Confirm</h4>
              <ul className="health-bullet-list">
                {(vetRecommendations.missingInfoToConfirm || []).map((item, idx) => (
                  <li key={idx}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="planner-vet-confirm-strip">
              🩺 {vetRecommendations.vetSignOffReminder}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
