import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatMoney } from '../utils/invoiceFormat';
import { formatCompactMoney } from '../utils/reportFormat';
import type { ReportChartPlan, RevenueChartPoint } from '../interfaces/subscriptionReport.interface';
import '../styles/RevenueChart.css';

interface RevenueTooltipProps {
    active?: boolean;
    payload?: ReadonlyArray<{ payload: RevenueChartPoint }>;
    plans: ReportChartPlan[];
}

const RevenueTooltip = ({ active, payload, plans }: RevenueTooltipProps) => {
    const point = active ? payload?.[0]?.payload : undefined;
    if (!point) return null;
    return (
        <div className="revenue_tooltip">
            <strong>{point.label}</strong>
            {plans.map((plan) => (
                <p key={plan.code}>
                    <svg className="swatch" viewBox="0 0 10 10" aria-hidden="true"><circle cx="5" cy="5" r="5" fill={plan.color} /></svg>
                    <span>{plan.name}</span>
                    <b>{formatMoney(Number(point[plan.code] ?? 0), 'PEN')}</b>
                </p>
            ))}
            <hr />
            <p><span>Cobrado</span><b>{formatMoney(point.gross, 'PEN')}</b></p>
            <p><span>Reembolsos</span><b>− {formatMoney(point.refunded, 'PEN')}</b></p>
            <p><span>Comisión MP</span><b>− {formatMoney(point.fee, 'PEN')}</b></p>
            <p className="net"><span>Neto</span><b>{formatMoney(point.net, 'PEN')}</b></p>
        </div>
    );
};

interface RevenueChartProps {
    data: RevenueChartPoint[];
    plans: ReportChartPlan[];
}

// Cobrado por período, apilado por plan.
export const RevenueChart = ({ data, plans }: RevenueChartProps) => (
    <div className="revenue_chart">
        <ResponsiveContainer width="100%" height={320}>
            <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 8 }} barCategoryGap="24%">
                <CartesianGrid vertical={false} />
                <XAxis dataKey="label" tickLine={false} axisLine={false} minTickGap={12} />
                <YAxis tickFormatter={formatCompactMoney} tickLine={false} axisLine={false} width={72} />
                <Tooltip content={<RevenueTooltip plans={plans} />} cursor={{ fill: 'var(--surface-muted)' }} />
                <Legend iconType="circle" iconSize={9} formatter={(value) => <span className="legend_text">{value}</span>} />
                {plans.map((plan, index) => (
                    <Bar
                        key={plan.code}
                        dataKey={plan.code}
                        name={plan.name}
                        stackId="gross"
                        fill={plan.color}
                        stroke="var(--surface)"
                        strokeWidth={1}
                        radius={index === plans.length - 1 ? [4, 4, 0, 0] : 0}
                        maxBarSize={48}
                    />
                ))}
            </BarChart>
        </ResponsiveContainer>
    </div>
);

export default RevenueChart;
