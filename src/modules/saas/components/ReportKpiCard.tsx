import type { ReportKpi } from '../interfaces/subscriptionReport.interface';
import '../styles/ReportKpiCard.css';

export const ReportKpiCard = ({ kpi }: { kpi: ReportKpi }) => (
    <article className={`report_kpi card ${kpi.key}`}>
        <span className="kpi_label">{kpi.label}</span>
        <strong className="kpi_value">{kpi.value}</strong>
        <span className="kpi_hint">{kpi.hint}</span>
    </article>
);

export default ReportKpiCard;
