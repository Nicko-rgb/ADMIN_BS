import { useNavigate } from 'react-router-dom';
import {
    ArrowLeft,
    Banknote, Bitcoin, Building2, ChevronDown, ChevronRight, Clock,
    CreditCard, Globe, Landmark, Percent, ShieldCheck, Store, Wallet, Wifi, WifiOff,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { EmptyScreen, ForbiddenScreen, NotFoundScreen, Button } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { usePermission } from '../../../shared/hooks/usePermission';
import usePaymentConfig from '../hooks/usePaymentConfig';
import MercadoPagoConnection from '../components/MercadoPagoConnection';
import PaymentAccountForm from '../components/PaymentAccountForm';
import type { PaymentConfigBranch } from '../interfaces/paymentConfig.interface';
import { formatPaymentCommission } from '../../../shared/utils/formatText';
import '../styles/PaymentConfig.css';

const CATEGORY_LABELS: Record<string, string> = {
    tarjeta_credito: 'Tarjetas de crédito',
    tarjeta_debito: 'Tarjetas de débito',
    transferencia_bancaria: 'Transferencias bancarias',
    billetera_digital: 'Billeteras digitales',
    efectivo: 'Efectivo',
    criptomoneda: 'Criptomonedas',
};

const CATEGORY_ICONS: Record<string, LucideIcon> = {
    tarjeta_credito: CreditCard,
    tarjeta_debito: CreditCard,
    transferencia_bancaria: Landmark,
    billetera_digital: Wallet,
    efectivo: Banknote,
    criptomoneda: Bitcoin,
};

const STATUS_LABELS: Record<NonNullable<PaymentConfigBranch['status']>, string> = {
    ACTIVE: 'Activa',
    INACTIVE: 'Inactiva',
    MAINTENANCE: 'Mantenimiento',
};

const STATUS_CLASSNAMES: Record<NonNullable<PaymentConfigBranch['status']>, string> = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    MAINTENANCE: 'maintenance',
};

const categoryIcon = (category: string): LucideIcon => CATEGORY_ICONS[category] ?? CreditCard;

const branchCountLabel = (count: number) => count === 1 ? '1 sucursal' : `${count} sucursales`;

const methodCountLabel = (count: number) => count === 1 ? '1 método' : `${count} métodos`;

// Esqueleto de las tarjetas de tipos de pago, con la misma grilla que las reales.
const PaymentCardsSkeleton = () => (
    <div className="payment_types_grid">
        {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="payment_type_card card_skeleton">
                <span className="skeleton icon_skeleton" />
                <span className="skeleton title_skeleton" />
                <span className="skeleton text_skeleton" />
                <span className="skeleton text_skeleton short" />
                <span className="skeleton button_skeleton" />
            </div>
        ))}
    </div>
);

// Encabezado de panel en carga: ícono, título y subtítulo.
const HeaderSkeleton = () => (
    <header className="section_header">
        <span className="skeleton icon_skeleton" />
        <div className="heading">
            <span className="skeleton title_skeleton" />
            <span className="skeleton text_skeleton" />
        </div>
    </header>
);

/**
 * Configuración de pagos de una empresa: árbol de sucursales y, de la sucursal seleccionada,
 * sus tipos de pago con la cuenta manual o de Mercado Pago de cada uno.
 */
const PaymentConfig = () => {
    const navigate = useNavigate();
    const can = usePermission();
    const canManagePayments = can('payment.account_manage');

    const {
        tenantId, company, branches, selectedBranch, selectBranch,
        isCompanyLoading, errorStatus, errorMessage, retry,
        detail, isDetailLoading, paymentGroups,
        reloadManualAccounts, reloadMercadoPago,
        isTreeOpen, toggleTree, paymentForm, openForm, closeForm,
    } = usePaymentConfig(canManagePayments);

    usePageHeader({
        title: 'Configuración de pagos',
        subtitle: company ? `Cuentas y credenciales de ${company.name}` : 'Cuentas y credenciales por sucursal',
        icon: CreditCard,
        entity: { type: 'company', publicId: company?.publicId, tenantId, current: 'Pagos' },
        documentTitle: company ? `Cuentas de Pagos · ${company.name}` : 'Pagos',
    });

    if (!canManagePayments) {
        return <ForbiddenScreen message="No tienes permiso para configurar los pagos de la empresa." onBack={() => navigate('/companys')} />;
    }

    if (isCompanyLoading) {
        return (
            <div className="payment_config_page" aria-busy="true" aria-label="Cargando empresa">
                <aside className="payment_config_tree card">
                    <HeaderSkeleton />
                    <div className="tree_body">
                        {Array.from({ length: 4 }, (_, index) => <span key={index} className="skeleton node_skeleton" />)}
                    </div>
                </aside>
                <section className="payment_config_detail card">
                    <HeaderSkeleton />
                    <div className="detail_body">
                        <PaymentCardsSkeleton />
                    </div>
                </section>
            </div>
        );
    }

    if (errorStatus === 'forbidden') {
        return <ForbiddenScreen message={errorMessage} onBack={() => navigate('/companys')} />;
    }

    if (errorStatus === 'unknown') {
        return <NotFoundScreen message={errorMessage} onRetry={retry} onBack={() => navigate('/companys')} />;
    }

    if (!company) {
        return <NotFoundScreen message={errorMessage} onBack={() => navigate('/companys')} />;
    }

    if (!selectedBranch) {
        return <EmptyScreen message="Esta empresa todavía no tiene sucursales. Registra una para configurar sus pagos." icon={Store} onAction={() => navigate(-1)} actionText='Volver' iconBtn={ArrowLeft} />;
    }

    const mpConnected = detail.mpAccount?.connected ?? false;
    const mpNeedsReconnect = detail.mpAccount?.needsReconnect ?? false;
    const mpLabel = mpConnected ? 'Ver cuenta' : mpNeedsReconnect ? 'Reconectar' : 'Conectar';

    return (
        <div className="payment_config_page">
            <aside className="payment_config_tree card">
                <header className="section_header">
                    <span className="icon_box center"><Store size={17} /></span>
                    <div className="heading">
                        <h2>Sucursales</h2>
                        <p>Elige una sede para ver sus métodos de pago</p>
                    </div>
                </header>

                <div className="tree_body">
                    <button type="button" className="tree_node tree_company" onClick={toggleTree} aria-expanded={isTreeOpen}>
                        <span className="node_icon center"><Building2 size={16} /></span>
                        <span className="node_text">
                            <strong>{company.name}</strong>
                            <small>{company.country.name} · {branchCountLabel(branches.length)}</small>
                        </span>
                        <img className="node_flag" src={company.country.flagUrl} alt="" />
                        {isTreeOpen ? <ChevronDown size={16} className="node_chevron" /> : <ChevronRight size={16} className="node_chevron" />}
                    </button>

                    {isTreeOpen && (
                        <div className="tree_children">
                            {branches.map((branch) => {
                                const isActive = selectedBranch.publicId === branch.publicId;
                                return (
                                    <button
                                        key={branch.publicId}
                                        type="button"
                                        className={`tree_node tree_branch ${isActive ? 'active' : ''}`}
                                        onClick={() => selectBranch(branch)}
                                        aria-pressed={isActive}
                                    >
                                        <span className="node_icon center"><Store size={15} /></span>
                                        <span className="node_text">
                                            <strong>{branch.name}</strong>
                                            <small>{branch.countryName} · {branch.address}</small>
                                        </span>
                                        {branch.status && (
                                            <span className={`status_badge ${STATUS_CLASSNAMES[branch.status]}`}>{STATUS_LABELS[branch.status]}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    )}
                </div>
            </aside>

            <section className="payment_config_detail card">
                <header className="section_header">
                    <span className="icon_box center"><Store size={17} /></span>
                    <div className="heading">
                        <h2>{selectedBranch.name}</h2>
                        <p>Métodos de pago disponibles en {selectedBranch.countryName}</p>
                    </div>
                    <div className="header_actions">
                        {mpConnected && (
                            <span className="mp_connected"><ShieldCheck size={13} />Mercado Pago MP</span>
                        )}
                        {!isDetailLoading && <span className="count_pill">{methodCountLabel(detail.types.length)}</span>}
                    </div>
                </header>

                <div className="detail_body">
                    {isDetailLoading ? (
                        <PaymentCardsSkeleton />
                    ) : paymentGroups.length === 0 ? (
                        <EmptyScreen message="No hay tipos de pago activos para el país de esta sucursal." icon={CreditCard} size="sm" />
                    ) : (
                        <div className="payment_types">
                            {paymentGroups.map((group) => {
                                const GroupIcon = categoryIcon(group.category);
                                return (
                                    <section key={group.category} className="payment_types_group">
                                        <header className="group_header">
                                            <span className="group_icon center"><GroupIcon size={15} /></span>
                                            <h3>{CATEGORY_LABELS[group.category] ?? group.category}</h3>
                                            <span className="group_count">{group.items.length}</span>
                                        </header>

                                        <div className="payment_types_grid">
                                            {group.items.map((item) => {
                                                const { type, account, usesMercadoPago, isCash, isConnected } = item;
                                                const TypeIcon = categoryIcon(type.category);
                                                const commission = formatPaymentCommission(type.commissionPercentage, type.fixedCommission, type.countryCurrency);

                                                return (
                                                    <article key={type.id} className="payment_type_card">
                                                        <div className="type_header">
                                                            <span className="type_icon center">
                                                                {type.iconUrl ? <img src={type.iconUrl} alt="" loading="lazy" /> : <TypeIcon size={18} />}
                                                            </span>
                                                            <div className="type_title">
                                                                <h4>{type.name}</h4>
                                                                <span className="type_code">{type.code}</span>
                                                            </div>
                                                        </div>

                                                        {type.description && <p className="type_description">{type.description}</p>}

                                                        <div className="type_meta">
                                                            {type.countryId !== null && (
                                                                <span className={`connection_status ${isConnected ? 'connected' : 'disconnected'}`}>
                                                                    {isConnected ? <Wifi size={12} /> : <WifiOff size={12} />}
                                                                    {isConnected ? 'Conectado' : 'No conectado'}
                                                                </span>
                                                            )}
                                                            {type.countryId === null && <span className="type_chip global"><Globe size={12} />Global</span>}
                                                            {type.provider && <span className="type_chip"><Building2 size={12} />{type.provider}</span>}
                                                            {type.processingTime && <span className="type_chip"><Clock size={12} />{type.processingTime}</span>}
                                                            {commission && <span className="type_chip"><Percent size={12} />{commission}</span>}
                                                        </div>

                                                        {isCash ? (
                                                            <p className="type_account_note">No requiere conectar una cuenta.</p>
                                                        ) : (
                                                            <Button
                                                                text={usesMercadoPago ? mpLabel : account ? 'Ver cuenta' : 'Conectar'}
                                                                icon={Wallet}
                                                                iconPosition="left"
                                                                color={isConnected ? 'primary-light' : 'accent'}
                                                                disabled={usesMercadoPago && !selectedBranch.supportsMercadoPago}
                                                                onClick={() => openForm(item)}
                                                            />
                                                        )}
                                                    </article>
                                                );
                                            })}
                                        </div>
                                    </section>
                                );
                            })}
                        </div>
                    )}
                </div>
            </section>

            {paymentForm && (paymentForm.item.usesMercadoPago ? (
                <MercadoPagoConnection
                    key={paymentForm.key}
                    sucursalPublicId={selectedBranch.publicId}
                    sucursalName={selectedBranch.name}
                    account={detail.mpAccount}
                    isOpen={paymentForm.isOpen}
                    onClose={closeForm}
                    onChanged={reloadMercadoPago}
                />
            ) : (
                <PaymentAccountForm
                    key={paymentForm.key}
                    branchName={selectedBranch.name}
                    paymentType={paymentForm.item.type}
                    branchPublicId={selectedBranch.publicId}
                    isOpen={paymentForm.isOpen}
                    onClose={closeForm}
                    onChanged={reloadManualAccounts}
                />
            ))}
        </div>
    );
};

export default PaymentConfig;
