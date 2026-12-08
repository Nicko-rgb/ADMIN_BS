import { InputField, SelectField } from '../../../shared/components';
import { BILLING_PERIOD_OPTIONS, GROUP_BY_OPTIONS, PRESET_OPTIONS } from '../utils/reportFormat';
import type { ReportFilters as ReportFiltersData, ReportOption } from '../interfaces/subscriptionReport.interface';
import '../styles/ReportFilters.css';

interface ReportFiltersProps {
    filters: ReportFiltersData;
    planOptions: ReportOption[];
    countryOptions: ReportOption[];
    onChange: (name: keyof ReportFiltersData, value: string) => void;
}

export const ReportFilters = ({ filters, planOptions, countryOptions, onChange }: ReportFiltersProps) => (
    <div className="report_filters card">
        <SelectField label="Rango" name="preset" value={filters.preset} options={PRESET_OPTIONS} onChange={(e) => onChange('preset', String(e.target.value))} />
        {filters.preset === 'custom' && (
            <>
                <InputField label="Desde" name="from" type="date" value={filters.from} max={filters.to} onChange={(e) => onChange('from', e.target.value)} />
                <InputField label="Hasta" name="to" type="date" value={filters.to} min={filters.from} onChange={(e) => onChange('to', e.target.value)} />
            </>
        )}
        <SelectField label="Agrupar" name="groupBy" value={filters.groupBy} options={GROUP_BY_OPTIONS} onChange={(e) => onChange('groupBy', String(e.target.value))} />
        <SelectField label="Plan" name="plan" value={filters.planPublicId} options={planOptions} showDefaultOption onChange={(e) => onChange('planPublicId', String(e.target.value))} />
        <SelectField label="Periodicidad" name="billing" value={filters.billingPeriod} options={BILLING_PERIOD_OPTIONS} showDefaultOption onChange={(e) => onChange('billingPeriod', String(e.target.value))} />
        <SelectField label="País" name="country" value={filters.countryId} options={countryOptions} showDefaultOption onChange={(e) => onChange('countryId', String(e.target.value))} />
    </div>
);

export default ReportFilters;
