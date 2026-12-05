import { BarChart3, Crown } from 'lucide-react';
import { EmptyScreen, ForbiddenScreen } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { useSubscriptionsReport } from '../hooks/useSubscriptionsReport';

const SubscriptionsPage = () => {
    const { canView } = useSubscriptionsReport();

    usePageHeader({
        title: 'Suscripciones',
        subtitle: 'Reporte de suscripciones e ingresos de la plataforma.',
        icon: Crown,
        breadcrumbs: [{ label: 'Suscripciones' }],
    });

    if (!canView) return <ForbiddenScreen message="No tienes acceso al reporte de suscripciones." />;

    return <EmptyScreen icon={BarChart3} message="El reporte de suscripciones estará disponible pronto." />;
};

export default SubscriptionsPage;
