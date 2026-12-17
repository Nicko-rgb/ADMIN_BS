import {
    Crown, Settings, Pencil, Store, Plus, Users, MapPin, Globe, Gift, Phone, FileText, Mail, CalendarDays,
    Building2, UserCircle, CardSim, RefreshCw, Smartphone, EllipsisVertical, CreditCard, Bell, ChartColumn, Trash2,
} from 'lucide-react';
import { Button, LoadingScreen, NotFoundScreen, ForbiddenScreen, EmptyScreen } from '../../../shared/components';
import { usePageHeader } from '../../../shared/store/headerStore';
import { PlanUsageBar } from '../../saas/components/PlanUsageBar';
import { formatPhone } from '../../../shared/utils/formatText';
import { formatDate } from '../../../shared/utils/formatDate';
import { DOCUMENT_TYPE_LABELS } from '../../../shared/utils/userConstants';
import CompanyEdit from '../components/CompanyEdit';
import SucursalForm from '../components/SucursalForm';
import CompanyDeleteModal from '../components/CompanyDeleteModal';
import useCompany from '../hooks/useCompany';
import useDeleteCompany from '../hooks/useDeleteCompany';
import '../styles/Company.css';

const ENABLED_LABELS = { A: 'Activo', I: 'Inactivo', P: 'Pendiente' } as const;
const ENABLED_CLASSNAMES = { A: 'active', I: 'inactive', P: 'pending' } as const;

const SUCURSAL_STATUS_LABELS = { ACTIVE: 'Activa', INACTIVE: 'Inactiva', MAINTENANCE: 'Mantenimiento' } as const;
const SUCURSAL_STATUS_CLASSNAMES = { ACTIVE: 'active', INACTIVE: 'inactive', MAINTENANCE: 'maintenance' } as const;

const Company = () => {
    const {
        company, subsidiaries, branchesStatus, planUsage, companyUsage,
        isLoading, errorStatus, errorMessage, retry,
        canViewUsers, canViewSubscription, canSyncPayment, isSyncingPayment, syncPayment,
        goToPayments, goToSubscription, goToUsers, goToSucursal,
        isEditCompanyOpen, openEditCompany, closeEditCompany, isSavingCompany, handleSubmitCompanyEdit, companyEditProps,
        isRegisterSucursalOpen, openRegisterSucursal, closeRegisterSucursal,
    } = useCompany();
    const deletion = useDeleteCompany(company);

    usePageHeader({
        showCard: false,
        entity: { type: 'company', publicId: company?.publicId, tenantId: company?.tenantId },
        documentTitle: errorStatus ? undefined : company?.name,
    });

    if (isLoading) {
        return <LoadingScreen message="Cargando empresa..." size="sm" />;
    }

    if (errorStatus === 'not_found') {
        return <NotFoundScreen message={errorMessage || 'La empresa que buscás no existe.'} />;
    }

    if (errorStatus === 'forbidden') {
        return <ForbiddenScreen message={errorMessage || 'No tenés acceso a esta empresa.'} />;
    }

    if (errorStatus === 'unknown') {
        return <NotFoundScreen message={errorMessage} onRetry={retry} />;
    }

    if (!company) {
        return <LoadingScreen message="Empresa no encontrada..." size="sm" />;
    }

    const { owner } = company;
    const ownerName = owner ? `${owner.firstName ?? ''} ${owner.lastName ?? ''}`.trim() || '—' : null;
    const isPrimary = companyUsage?.isPrimary ?? false;
    const subscription = planUsage?.subscription;
    const planFeatures = planUsage?.features;

    return (
        <div className="company_page">
            <section className="company_hero card">
                <div className="avatar center">{company.name.charAt(0).toUpperCase()}</div>
                <div className="identity">
                    <span className="kicker"><Building2 size={14} /> Perfil de empresa</span>
                    <h1 className="name">{company.name}</h1>
                    <div className="badges">
                        {company.isEnabled && (
                            <span className={`status_badge ${ENABLED_CLASSNAMES[company.isEnabled]}`}>{ENABLED_LABELS[company.isEnabled]}</span>
                        )}
                        <span className="badge plan"><Gift size={14} /> Plan {subscription?.planName ?? '—'}</span>
                        <span className={`badge ${isPrimary ? 'primary' : 'secondary'}`}>{isPrimary ? 'Empresa primaria' : 'Empresa secundaria'}</span>
                    </div>
                </div>
                <div className="actions">
                    <Button text="Editar" icon={Pencil} onClick={openEditCompany} data-tour="company-edit" />
                    <div className="context_menu" data-tour="company-menu">
                        <button type="button" className="menu_trigger" aria-haspopup="menu" aria-label="Más acciones" title="Más acciones">
                            <EllipsisVertical size={18} />
                        </button>
                        <div className="menu_list" role="menu" aria-label="Acciones de la empresa">
                            <button type="button" role="menuitem" className="menu_item" onClick={goToPayments}>
                                <CreditCard size={16} /> Configurar pagos
                            </button>
                            {canSyncPayment && (
                                <button type="button" role="menuitem" className="menu_item" onClick={syncPayment} disabled={isSyncingPayment}>
                                    <RefreshCw size={16} /> {isSyncingPayment ? 'Sincronizando...' : 'Sincronizar pago'}
                                </button>
                            )}
                            {canViewUsers && (
                                <button type="button" role="menuitem" className="menu_item" onClick={goToUsers}>
                                    <Users size={16} /> Usuarios
                                </button>
                            )}
                            {deletion.canDelete && (
                                <button type="button" role="menuitem" className="menu_item danger" onClick={deletion.open}>
                                    <Trash2 size={16} /> Eliminar empresa
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <div className="company_body">
                <div className="main_column">
                    <section className="company_info card" data-tour="company-info">
                        <header className="block_header">
                            <span className="block_icon center"><Building2 size={18} /></span>
                            <div className="heading">
                                <h2>Información</h2>
                                <p>Datos fiscales y de contacto de la empresa.</p>
                            </div>
                        </header>
                        <div className="info_chips">
                            <span className="info_chip">
                                <span className="chip_label">RUC / Documento</span>
                                <span className="chip_value"><CardSim size={16} /><span>{company.document}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Dirección</span>
                                <span className="chip_value"><MapPin size={16} /><span>{company.address || '—'}</span></span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Ubicación</span>
                                <span className="chip_value">
                                    {company.country?.flagUrl && <img src={company.country.flagUrl} alt="" />}
                                    <span>{[company.country?.name, company.ubigeo?.formatted].filter(Boolean).join(' · ')}</span>
                                </span>
                            </span>
                            <span className="info_chip">
                                <span className="chip_label">Celular</span>
                                <span className="chip_value"><Smartphone size={16} /><span>{formatPhone(company.country?.phoneCode, company.phoneCell)}</span></span>
                            </span>
                            {company.phone && (
                                <span className="info_chip">
                                    <span className="chip_label">Teléfono fijo</span>
                                    <span className="chip_value"><Phone size={16} /><span>{company.phone}</span></span>
                                </span>
                            )}
                            <span className="info_chip">
                                <span className="chip_label">Registrada</span>
                                <span className="chip_value"><CalendarDays size={16} /><span>{formatDate(company.createdAt)}</span></span>
                            </span>
                        </div>
                    </section>

                    <section className="company_branches card">
                        <header className="block_header">
                            <span className="block_icon center"><Store size={18} /></span>
                            <div className="heading">
                                <h2>Sucursales</h2>
                                <p>Sedes de la empresa y sus ubicaciones.</p>
                            </div>
                            <div className="controls">
                                <PlanUsageBar value={companyUsage?.subsidiaries} label="Sucursales" />
                                <Button text="Sucursal" icon={Plus} onClick={openRegisterSucursal} data-tour="company-branch-add" />
                            </div>
                        </header>
                        {branchesStatus === 'loading' ? (
                            <LoadingScreen message="Sucursales..." size="sm" />
                        ) : subsidiaries.length > 0 ? (
                            <div className="branches_grid">
                                {subsidiaries.map((subsidiary, index) => (
                                    <article className="branch_card card" key={subsidiary.publicId} data-tour={index === 0 ? 'company-branch-card' : undefined}>
                                        <div className="card_head">
                                            <div className="avatar center">{subsidiary.name.charAt(0).toUpperCase()}</div>
                                            <h3 className="name" title={subsidiary.name}>{subsidiary.name}</h3>
                                            {subsidiary.status && (
                                                <span className={`status_badge ${SUCURSAL_STATUS_CLASSNAMES[subsidiary.status]}`}>{SUCURSAL_STATUS_LABELS[subsidiary.status]}</span>
                                            )}
                                        </div>
                                        <div className="card_info">
                                            <p title={subsidiary.address}><MapPin size={16} /><span>{subsidiary.address}</span></p>
                                            <p title={subsidiary.ubigeo ?? undefined}><Globe size={16} /><span>{subsidiary.ubigeo ?? '—'}</span></p>
                                        </div>
                                        <Button text="Administrar" icon={Settings} color="secondary" size="lg" onClick={() => goToSucursal(subsidiary.publicId)} />
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <EmptyScreen message="Aún no tienes sucursales registradas" icon={Store} size="sm" />
                        )}
                    </section>
                </div>

                <aside className="side_column">
                    <section className="company_owner card">
                        <header className="block_header">
                            <span className="block_icon center"><UserCircle size={18} /></span>
                            <div className="heading">
                                <h2>Dueño</h2>
                                <p>Titular de la empresa.</p>
                            </div>
                        </header>
                        {owner ? (
                            <>
                                <div className="owner_identity">
                                    <div className="avatar center">{ownerName?.charAt(0).toUpperCase()}</div>
                                    <strong title={ownerName ?? undefined}>{ownerName}</strong>
                                </div>
                                <div className="info_chips stacked">
                                    <span className="info_chip">
                                        <span className="chip_label">Documento</span>
                                        <span className="chip_value">
                                            <FileText size={16} />
                                            <span>{owner.documentType ? `${DOCUMENT_TYPE_LABELS[owner.documentType]} ` : ''}{owner.documentNumber ?? '—'}</span>
                                        </span>
                                    </span>
                                    <span className="info_chip">
                                        <span className="chip_label">Teléfono</span>
                                        <span className="chip_value"><Smartphone size={16} /><span>{formatPhone(owner.country?.phoneCode, owner.phone)}</span></span>
                                    </span>
                                    <span className="info_chip">
                                        <span className="chip_label">Correo</span>
                                        <span className="chip_value"><Mail size={16} /><span>{owner.email ?? '—'}</span></span>
                                    </span>
                                    <span className="info_chip">
                                        <span className="chip_label">País</span>
                                        <span className="chip_value">
                                            {owner.country?.flagUrl && <img src={owner.country.flagUrl} alt="" />}
                                            <span>{owner.country?.name ?? '—'}</span>
                                        </span>
                                    </span>
                                </div>
                            </>
                        ) : (
                            <p className="empty_hint">Sin dueño asignado.</p>
                        )}
                    </section>

                    <section className="company_plan card" data-tour="company-plan">
                        <header className="block_header">
                            <span className="block_icon center"><Gift size={18} /></span>
                            <div className="heading">
                                <h2>Plan</h2>
                                <p>Suscripción y consumo.</p>
                            </div>
                        </header>
                        <div className="plan_stats">
                            <div className="stat">
                                <span className="label">Plan actual</span>
                                <strong>{subscription?.planName ?? '—'}</strong>
                            </div>
                            <div className="stat">
                                <span className="label">Vigencia</span>
                                <strong className={subscription?.isEffective ? 'effective' : 'expired'}>
                                    {subscription ? (subscription.isEffective ? 'Vigente' : 'No vigente') : '—'}
                                </strong>
                            </div>
                        </div>
                        <div className="plan_usage">
                            <PlanUsageBar value={planUsage?.companies} label="Empresas" />
                            <PlanUsageBar value={companyUsage?.subsidiaries} label="Sucursales" />
                            <PlanUsageBar value={companyUsage?.users} label="Usuarios" />
                        </div>
                        {planFeatures && (
                            <ul className="plan_features">
                                <li>
                                    <Bell size={16} />
                                    <span>Notificaciones</span>
                                    <strong>{planFeatures.notificationsTier === 'full' ? 'Todos los canales' : 'Solo email'}</strong>
                                </li>
                                <li>
                                    <ChartColumn size={16} />
                                    <span>Reportes avanzados</span>
                                    <strong className={planFeatures.advancedReports ? 'included' : 'excluded'}>
                                        {planFeatures.advancedReports ? 'Incluido' : 'No incluido'}
                                    </strong>
                                </li>
                            </ul>
                        )}
                        {canViewSubscription && (
                            <Button text="Ver suscripción" icon={Crown} color="secondary" onClick={goToSubscription} />
                        )}
                    </section>
                </aside>
            </div>

            <CompanyEdit
                isOpen={isEditCompanyOpen}
                onClose={closeEditCompany}
                onSubmit={handleSubmitCompanyEdit}
                isSaving={isSavingCompany}
                fields={companyEditProps}
            />


            <CompanyDeleteModal {...deletion} />

            {isRegisterSucursalOpen && (
                <SucursalForm
                    companyPublicId={company.publicId}
                    sucursalPublicId={null}
                    onClose={closeRegisterSucursal}
                    onSaved={retry}
                />
            )}
        </div>
    );
};

export default Company;
