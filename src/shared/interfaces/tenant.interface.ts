
interface Braches {
    name: string;
    publicId: string;
    status: string;
}

interface Company {
    name: string;
    publicId: string;
    status: string;
    branches: Braches [];
}

export interface TenantData {
    companies: Company [];
}