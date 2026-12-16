import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import PaymentConfigService from '../service/paymentConfigService';

// Retorno de Mercado Pago: conecta la cuenta una sola vez y vuelve a la sucursal.
const useMercadoPagoCallback = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const code = searchParams.get('code');
    const state = searchParams.get('state');

    const [error, setError] = useState(code && state ? '' : 'No se completó la autorización en Mercado Pago.');
    const hasStarted = useRef(false);

    useEffect(() => {
        if (!code || !state || hasStarted.current) return;
        hasStarted.current = true;

        const connect = async () => {
            try {
                const { message, tenantId, sucursalPublicId } = await PaymentConfigService.connectMercadoPago({ code, state });
                toast.success(message);
                navigate(`/company/payments/config?tenant=${tenantId}&branch=${sucursalPublicId}`, { replace: true });
            } catch (err) {
                setError(handleApiError(err));
            }
        };

        void connect();
    }, [code, state, navigate]);

    const goToCompanies = () => navigate('/companys', { replace: true });

    return { error, goToCompanies };
};

export default useMercadoPagoCallback;
