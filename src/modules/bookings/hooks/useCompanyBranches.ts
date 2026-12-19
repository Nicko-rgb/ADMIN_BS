import { useState } from 'react';
import { handleApiError } from '../../../shared/utils/errorHandler';
import SucursalService from '../../companys/service/sucursalService';
import type { CompanySubsidiary } from '../../companys/interfaces/company.interface';

// Sucursales de una empresa: se piden al desplegarla por primera vez.
export const useCompanyBranches = (companyPublicId: string) => {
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
            setBranches(await SucursalService.listByCompany(companyPublicId));
        } catch (err) {
            setError(handleApiError(err));
        } finally {
            setIsLoading(false);
        }
    };

    return { isOpen, branches: branches ?? [], isLoading, error, toggle };
};
