import { useEffect } from 'react';
import { useCatalogActive } from './useCatalogActive';
import { isBranchScope } from '../utils/userConstants';
import { assignmentOptions, getUserFormFields, showsAssignment } from '../utils/userForm';
import type { CompanyContextData } from '../interfaces/session.interface';
import type { ManagedRole, UserFormMode, UserFormValues } from '../interfaces/user.interface';

interface UseUserFormFieldsArgs {
    role: ManagedRole;
    mode: UserFormMode;
    values: UserFormValues;
    onChange: <K extends keyof UserFormValues>(field: K, value: UserFormValues[K]) => void;
    tree: CompanyContextData | null;
}

// Catálogos, campos visibles y opciones de asignación de los campos de UserFormManage.
export const useUserFormFields = ({ role, mode, values, onChange, tree }: UseUserFormFieldsArgs) => {
    const { countries, loadCountries, roles, loadRoles } = useCatalogActive();
    const fields = getUserFormFields(role, mode, values);
    const showRole = Boolean(fields.role);
    const showAssignment = showsAssignment(role, mode, tree);
    const options = assignmentOptions(tree, mode);
    const assignmentField: 'companies' | 'sucursales' = values.assignment_tab === 'company' ? 'companies' : 'sucursales';

    useEffect(() => {
        loadCountries();
        if (showRole) loadRoles();
    }, [loadCountries, loadRoles, showRole]);

    // Marca/desmarca una empresa o sucursal en la asignación.
    const toggleAssignment = (field: 'companies' | 'sucursales', publicId: string) => {
        const selected = values[field];
        onChange(field, selected.includes(publicId) ? selected.filter((id) => id !== publicId) : [...selected, publicId]);
    };

    return {
        fields,
        showRole,
        showAssignment,
        assignmentField,
        assignmentOptions: options[assignmentField],
        countryOptions: countries.map((country) => ({ value: country.id, label: country.country })),
        phoneCode: countries.find((country) => country.id === values.country_id)?.phoneCode,
        roleOptions: roles.filter((item) => isBranchScope(item.scopeLevel)).map((item) => ({ value: item.key, label: item.label })),
        toggleAssignment,
    };
};

export default useUserFormFields;
