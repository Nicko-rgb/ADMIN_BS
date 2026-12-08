import type { ReportStateRow } from '../interfaces/subscriptionReport.interface';
import '../styles/SubscriptionStates.css';

// Cantidad de suscripciones en cada estado actual.
export const SubscriptionStates = ({ rows }: { rows: ReportStateRow[] }) => (
    <ul className="subscription_states">
        {rows.map((row) => (
            <li key={row.state}>
                <span className={`state_badge ${row.tone}`}>{row.label}</span>
                <strong>{row.total}</strong>
            </li>
        ))}
    </ul>
);

export default SubscriptionStates;
