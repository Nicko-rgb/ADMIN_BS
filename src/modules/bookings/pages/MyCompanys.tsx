import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Building2, CalendarDays, ChevronDown, ChevronUp, MapPin, Search } from 'lucide-react';
import { usePageHeader } from '../../../shared/store/headerStore';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import type { ContextCompany } from '../../../shared/interfaces/session.interface';
import type { CompanyAdmin, CompanySubsidiary } from '../../companys/interfaces/company.interface';
import SucursalService from '../../companys/service/sucursalService';
import { useCompanySearch } from '../hooks/useCompanySearch';
import { useMyCompanys } from '../hooks/useMyCompanys';
import '../styles/MyCompanys.css';

const Branches = ({ tenantId, branches }: { tenantId: string; branches: { publicId: string; name: string; detail?: string | null }[] }) => (
    branches.length ? (
        <ul className="booking_companies_branches">
            {branches.map((branch) => (
                <li className="booking_companies_branch" key={branch.publicId}>
                    <span className="booking_companies_branch_icon"><MapPin size={17} /></span>
                    <div className="booking_companies_branch_info"><strong>{branch.name}</strong><span>{branch.detail || 'Sucursal'}</span></div>
                    <Link className="booking_companies_branch_link" to={`/bookings/${encodeURIComponent(tenantId)}/branch/${encodeURIComponent(branch.publicId)}`} aria-label={`Ir a reservas de ${branch.name}`}>
                        Ir a reservas <ArrowRight size={16} />
                    </Link>
                </li>
            ))}
        </ul>
    ) : <p className="booking_companies_empty_branch">No hay sucursales disponibles.</p>
);

const ContextCompanyCard = ({ tenantId, company }: { tenantId: string; company: ContextCompany }) => {
    const branches = company.sucursales;

    return (
        <article className="booking_companies_card">
            <div className="booking_companies_card_header">
                <span className="booking_companies_company_icon"><Building2 size={21} /></span>
                <div className="booking_companies_card_title">
                    <h3>{company.name}</h3>
                    <p>{company.isPrimary ? 'Empresa principal' : 'Empresa'} · {branches.length} {branches.length === 1 ? 'sucursal' : 'sucursales'}</p>
                </div>
            </div>
            <Branches tenantId={tenantId} branches={branches.map((branch) => {
                const spaces = branch.spaces.length;
                return {
                    publicId: branch.publicId, name: branch.name,
                    detail: `${spaces} ${spaces === 1 ? 'espacio deportivo' : 'espacios deportivos'}`,
                };
            })} />
        </article>
    );
};

// Las sucursales de la empresa se piden al desplegarla por primera vez.
const SystemCompanyCard = ({ company }: { company: CompanyAdmin }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [branches, setBranches] = useState<CompanySubsidiary[] | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const toggle = async () => {
        setIsOpen(!isOpen);
        if (isOpen || branches !== null || isLoading) return;
        setIsLoading(true);
        setError('');
        try {
            setBranches(await SucursalService.listByCompany(company.publicId));
        } catch (err) {
            setError(handleApiError(err));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <article className="booking_companies_card">
            <div className="booking_companies_card_header">
                <span className="booking_companies_company_icon"><Building2 size={21} /></span>
                <div className="booking_companies_card_title"><h3>{company.name}</h3><p>Documento: {company.document || 'No registrado'}</p></div>
                <button className="booking_companies_expand" type="button" onClick={() => void toggle()} aria-expanded={isOpen}>
                    {isOpen ? 'Ocultar sucursales' : 'Ver sucursales'} {isOpen ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                </button>
            </div>
            {isOpen && (isLoading ? <p className="booking_companies_empty_branch" role="status">Cargando sucursales...</p>
                : error ? <p className="booking_companies_empty_branch" role="alert">{error} Cierra y vuelve a abrir para reintentar.</p>
                    : <Branches tenantId={company.tenantId} branches={(branches ?? []).map((branch) => ({ ...branch, detail: branch.address }))} />)}
        </article>
    );
};

const SystemCompanies = () => {
    const { search, page, companies, pagination, isLoading, error, handleSearch, goToPage, retry } = useCompanySearch();

    return (
        <>
            <form key={search} className="booking_companies_search" onSubmit={handleSearch} role="search">
                <label htmlFor="booking-company-search">Buscar empresa</label>
                <div className="booking_companies_search_row">
                    <div className="booking_companies_input"><Search size={19} /><input id="booking-company-search" name="search" defaultValue={search} placeholder="Nombre o documento" /></div>
                    <button type="submit">Buscar</button>
                </div>
            </form>
            <div className="booking_companies_section_heading"><div><h2>Empresas</h2><p>Busca una empresa para consultar sus sucursales.</p></div></div>
            {isLoading ? <p className="booking_companies_message" role="status">Cargando empresas...</p>
                : error ? <div className="booking_companies_message" role="alert">{error} <button type="button" onClick={retry}>Reintentar</button></div>
                    : companies.length ? <div className="booking_companies_list">{companies.map((company) => <SystemCompanyCard key={company.publicId} company={company} />)}</div>
                        : <p className="booking_companies_message">{search ? 'No encontramos empresas para esta búsqueda.' : 'No hay empresas registradas.'}</p>}
            {!isLoading && !error && pagination && pagination.totalPages > 1 && (
                <nav className="booking_companies_pagination" aria-label="Páginas de empresas">
                    <button type="button" disabled={page <= 1} onClick={() => goToPage(page - 1)}>Anterior</button>
                    <span>Página {page} de {pagination.totalPages}</span>
                    <button type="button" disabled={page >= pagination.totalPages} onClick={() => goToPage(page + 1)}>Siguiente</button>
                </nav>
            )}
        </>
    );
};

const MyCompanys = () => {
    const { isSystem, tenantId, companies, isLoading, error } = useMyCompanys();

    usePageHeader({
        title: 'Reservas',
        subtitle: 'Empresas y sucursales disponibles para gestionar reservas',
        icon: CalendarDays,
        breadcrumbs: [
            { label: 'Reservas' },
        ],
        onNotificationClick: () => toast.info('Notificaciones'),
    });

    return (
        <main className="booking_companies_page">
            {isSystem ? <SystemCompanies /> : (
                <>
                    <div className="booking_companies_section_heading"><div><h2>Mis empresas y sucursales</h2><p>Estas son las empresas y sucursales disponibles en tu cuenta.</p></div></div>
                    {isLoading ? <p className="booking_companies_message" role="status">Cargando empresas...</p>
                        : error ? <p className="booking_companies_message" role="alert">{error}</p>
                        : companies.length && tenantId ? <div className="booking_companies_list">{companies.map((company) => <ContextCompanyCard key={company.publicId} tenantId={tenantId} company={company} />)}</div>
                            : <p className="booking_companies_message">No tienes empresas ni sucursales asignadas.</p>}
                </>
            )}
        </main>
    );
};

export default MyCompanys;
