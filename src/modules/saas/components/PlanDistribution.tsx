import { Bar, BarChart, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { ReportChartPlan } from '../interfaces/subscriptionReport.interface';
import '../styles/PlanDistribution.css';

interface PlanDistributionProps {
    slices: (ReportChartPlan & { total: number })[];
    billingSplit: { monthly: number; yearly: number };
}

const ROW_HEIGHT = 44;

// Suscripciones vigentes por plan y por periodicidad.
export const PlanDistribution = ({ slices, billingSplit }: PlanDistributionProps) => (
    <div className="plan_distribution">
        {slices.length === 0 ? (
            <p className="empty">No hay suscripciones vigentes con estos filtros.</p>
        ) : (
            <ResponsiveContainer width="100%" height={slices.length * ROW_HEIGHT + 16}>
                <BarChart data={slices} layout="vertical" margin={{ top: 8, right: 40, bottom: 8, left: 0 }}>
                    <XAxis type="number" hide allowDecimals={false} />
                    <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} width={84} />
                    <Tooltip cursor={{ fill: 'var(--surface-muted)' }} formatter={(value) => [value, 'Vigentes']} />
                    <Bar dataKey="total" radius={[0, 4, 4, 0]} maxBarSize={22}>
                        {slices.map((slice) => <Cell key={slice.code} fill={slice.color} />)}
                        <LabelList dataKey="total" position="right" />
                    </Bar>
                </BarChart>
            </ResponsiveContainer>
        )}
        <dl className="billing_split">
            <div><dt>Mensuales</dt><dd>{billingSplit.monthly}</dd></div>
            <div><dt>Anuales</dt><dd>{billingSplit.yearly}</dd></div>
        </dl>
    </div>
);

export default PlanDistribution;
