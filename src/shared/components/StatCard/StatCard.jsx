import './StatCard.css';

export function StatCard({ icon, value, label, tone = 'green', highlight = false }) {
  return (
    <div className={`stat-card stat-card--${tone} ${highlight ? 'stat-card--highlight' : ''}`.trim()}>
      {icon && <span className="stat-card__icon" aria-hidden="true">{icon}</span>}
      <div>
        <p className="stat-card__value">{value}</p>
        <p className="stat-card__label">{label}</p>
      </div>
    </div>
  );
}
