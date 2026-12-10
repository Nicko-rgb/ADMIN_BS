import { useEffect, useMemo, useState } from 'react';
import { iconNames, type IconName } from 'lucide-react/dynamic';
import { MenuService } from '../service/menuService';
import { handleApiError } from '../utils/errorHandler';
import type { MenuGroup, MenuItem, MenuNode } from '../interfaces/menu.interface';

const normalizeIconName = (name: string): string => name.trim().replace(/-/g, '').toLowerCase();

const lucideNames = new Map<string, IconName>(
    iconNames.map((name) => [normalizeIconName(name), name]),
);

export const resolveLucideIconName = (name: string | null): IconName | null =>
    name ? lucideNames.get(normalizeIconName(name)) ?? null : null;

/**
 * Agrupa el menú plano del backend por groupTitle y anida los hijos por parentKey,
 * respetando el orden que ya trae.
 */
const buildMenuGroups = (items: MenuItem[]): MenuGroup[] => {
    const groups: MenuGroup[] = [];

    for (const root of items.filter((item) => !item.parentKey)) {
        const title = root.groupTitle ?? '';
        let group = groups.find((g) => g.title === title);
        if (!group) {
            group = { title, items: [] };
            groups.push(group);
        }

        const children: MenuNode[] = items
            .filter((item) => item.parentKey === root.key)
            .map((item) => ({ ...item, children: [] }));

        group.items.push({ ...root, children });
    }

    return groups;
};

// Menú del usuario (filtrado por permisos en el backend), agrupado para el sidebar, con los ítems expandidos.
export const useMenu = () => {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedKeys, setExpandedKeys] = useState<Set<string>>(new Set());

    useEffect(() => {
        let active = true;

        MenuService.getMenu()
            .then((data) => { if (active) setItems(Array.isArray(data) ? data : []); })
            .catch((err) => { if (active) setError(handleApiError(err)); })
            .finally(() => { if (active) setIsLoading(false); });

        return () => { active = false; };
    }, []);

    const groups = useMemo(() => buildMenuGroups(items), [items]);

    const toggleExpanded = (key: string) => {
        setExpandedKeys((prev) => {
            const next = new Set(prev);
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    return { groups, isLoading, error, expandedKeys, toggleExpanded };
};
