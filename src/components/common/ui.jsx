import { LEVEL_COLOR } from '../../utils/levels';
export const Card = ({ title, subtitle, action, children, className = '' }) => (
  <section className={`surface-card ${className}`}>
    {(title||action)&&<div className="card-heading"><div>{title&&<h3>{title}</h3>}{subtitle&&<p>{subtitle}</p>}</div>{action&&<div>{action}</div>}</div>}
    {children}
  </section>
);
export const Badge = ({ level }) => <span className="level-badge" style={{'--level-color':LEVEL_COLOR[level]||'#8da982'}}>{level}</span>;
export const Stat = ({ label, value, sub, icon, unit, accent='' }) => (
  <div className={`stat-card ${accent}`}><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className="stat-value">{value}<small>{unit}</small></div>{sub&&<div className="stat-sub">{sub}</div>}</div>
);
export const SimTag = () => <span className="sim-tag">DEMO</span>;
export const Empty = ({ text }) => <div className="empty-state">{text}</div>;
export const btn = 'soft-button';
