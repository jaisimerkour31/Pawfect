import React from 'react';
import { Syringe, AlertTriangle, CheckCircle2, Clock, HelpCircle, CalendarClock } from 'lucide-react';

function getStatusBadgeMeta(status) {
  switch (status) {
    case 'Completed':
      return { className: 'status-completed', icon: <CheckCircle2 size={14} />, label: 'Completed' };
    case 'Due':
      return { className: 'status-due', icon: <AlertTriangle size={14} />, label: 'Due' };
    case 'Upcoming':
      return { className: 'status-upcoming', icon: <CalendarClock size={14} />, label: 'Upcoming' };
    default:
      return { className: 'status-consult', icon: <HelpCircle size={14} />, label: 'Consult a Vet' };
  }
}

export default function VaccinationTimeline({ roadmap, petType, region }) {
  if (!roadmap) return null;

  const timeline = Array.isArray(roadmap.timeline) ? roadmap.timeline : [];

  return (
    <section className="planner-dashboard-section">
      <div className="planner-section-header">
        <div className="health-card-icon">
          <Syringe size={22} />
        </div>
        <div>
          <h3>2. Personalised Vaccination Roadmap</h3>
          <p>
            Chronological educational timeline for {petType} in {region} — confirm final dates with your veterinarian.
          </p>
        </div>
      </div>

      <div className="planner-roadmap-intro">
        <p>{roadmap.overview}</p>
        {roadmap.lifeStageAwareness && (
          <p className="planner-sub-note">
            <strong>Life Stage Awareness:</strong> {roadmap.lifeStageAwareness}
          </p>
        )}
        {roadmap.regionalNote && (
          <div className="health-rabbit-regional-note">
            <AlertTriangle size={18} />
            <span>
              <strong>Regional Guidance ({region}):</strong> {roadmap.regionalNote}
            </span>
          </div>
        )}
      </div>

      {/* Chronological Timeline */}
      {timeline.length > 0 ? (
        <div className="planner-timeline">
          {timeline.map((item, idx) => {
            const statusMeta = getStatusBadgeMeta(item.status);
            return (
              <div key={`${item.vaccineName}-${idx}`} className="planner-timeline-item">
                <div className="planner-timeline-marker" aria-hidden="true">
                  <span>{idx + 1}</span>
                </div>
                <div className="planner-timeline-card">
                  <div className="planner-timeline-top">
                    <div>
                      <span className="planner-vaccine-stage">
                        <Clock size={13} /> {item.recommendedAgeOrStage}
                      </span>
                      <h4>{item.vaccineName}</h4>
                      {item.category && (
                        <span className="planner-vaccine-category">{item.category}</span>
                      )}
                    </div>
                    <span className={`planner-status-badge ${statusMeta.className}`}>
                      {statusMeta.icon} {statusMeta.label}
                    </span>
                  </div>

                  <div className="planner-timeline-details">
                    <p>
                      <strong>Purpose:</strong> {item.purpose}
                    </p>
                    <p>
                      <strong>Initial Vaccination:</strong> {item.initialSeriesInfo}
                    </p>
                    <p>
                      <strong>Booster / Follow-Up:</strong> {item.boosterInfo}
                    </p>
                    {item.importantNotes && (
                      <p className="planner-vaccine-note">
                        <strong>Important Notes:</strong> {item.importantNotes}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="health-muted-note">
          No timeline items were returned. Please consult a local veterinarian for an age-appropriate schedule.
        </p>
      )}

      <div className="planner-vet-confirm-strip">
        ℹ️ <strong>Veterinary Confirmation Required:</strong>{' '}
        {roadmap.vetConfirmationNote ||
          'Every pet is unique. Always confirm your final vaccination schedule and booster intervals with a qualified veterinarian.'}
      </div>
    </section>
  );
}
