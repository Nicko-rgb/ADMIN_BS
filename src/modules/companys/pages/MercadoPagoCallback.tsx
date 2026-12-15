import { Wallet } from 'lucide-react';
import { EmptyScreen, LoadingScreen } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import useMercadoPagoCallback from '../hooks/useMercadoPagoCallback';

// Página a la que Mercado Pago devuelve al usuario después de autorizar la conexión.
const MercadoPagoCallback = () => {
    const { error, goToCompanies } = useMercadoPagoCallback();

    usePageHeader({
        title: 'Conectar Mercado Pago',
        subtitle: 'Cuenta para cobrar las reservas de la sucursal',
        icon: Wallet,
        documentTitle: 'Conectar Mercado Pago',
    });

    if (error) {
        return <EmptyScreen message={error} icon={Wallet} actionText="Volver a empresas" onAction={goToCompanies} />;
    }

    return <LoadingScreen message="Conectando Mercado Pago..." />;
};

export default MercadoPagoCallback;
