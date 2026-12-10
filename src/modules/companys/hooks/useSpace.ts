import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { handleApiError, getApiErrorStatus } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import { useHashModal } from './useHashModal';
import SpaceService from '../service/spaceService';
import BusinessHourService from '../service/bussinesHourService';
import type { SpaceDetail, SpaceMediaFile, SpaceModal, SpaceTab } from '../interfaces/space.interface';
import type { BusinessHourData, DaySchedule, HourDay } from '../interfaces/bussinesHour.interfece';
import type { EntityStatus } from '../interfaces/sucursal.interface';
import { usePageTour } from '../../../shared/hooks/usePageTour';
import { spaceTours } from '../tours';

const SPACE_MODALS: SpaceModal[] = ['space-edit', 'space-media', 'space-hours'];

export type SpaceErrorStatus = 'not_found' | 'forbidden' | 'unknown';

const WEEK_DAYS: HourDay[] = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export const useSpace = () => {
    const { spacePublicId } = useParams<{ spacePublicId: string }>();
    const navigate = useNavigate();

    const [space, setSpace] = useState<SpaceDetail | null>(null);
    const [media, setMedia] = useState<SpaceMediaFile[]>([]);
    const [businessHours, setBusinessHours] = useState<BusinessHourData[]>([]);

    const [isLoading, setIsLoading] = useState(true);
    const [mLoading, setMLoading] = useState(true);
    const [hLoading, setHLoading] = useState(true);
    const [errorStatus, setErrorStatus] = useState<SpaceErrorStatus | null>(null);
    const [errorMessage, setErrorMessage] = useState('');

    const [spaceToken, setSpaceToken] = useState(0);
    const [mediaToken, setMediaToken] = useState(0);
    const [hoursToken, setHoursToken] = useState(0);

    const [activeTab, setActiveTab] = useState<SpaceTab>('schedule');
    const { activeModal, openModal, closeModal } = useHashModal(SPACE_MODALS);
    const [mediaToView, setMediaToView] = useState<SpaceMediaFile | null>(null);
    const [mediaToDelete, setMediaToDelete] = useState<SpaceMediaFile | null>(null);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isTogglingStatus, setIsTogglingStatus] = useState(false);

    useEffect(() => {
        if (!spacePublicId) return;
        let active = true;

        const fetchSpace = async () => {
            setIsLoading(true);
            setErrorStatus(null);
            try {
                const { data } = await SpaceService.spaceById(spacePublicId);
                if (active) setSpace(data);
            } catch (err) {
                if (!active) return;
                const status = getApiErrorStatus(err);
                setErrorStatus(status === 404 ? 'not_found' : status === 403 ? 'forbidden' : 'unknown');
                setErrorMessage(handleApiError(err));
            } finally {
                if (active) setIsLoading(false);
            }
        };

        fetchSpace();
        return () => { active = false; };
    }, [spacePublicId, spaceToken]);

    useEffect(() => {
        if (!spacePublicId) return;
        let active = true;

        const fetchMedia = async () => {
            setMLoading(true);
            try {
                const data = await SpaceService.getMedia(spacePublicId);
                if (active) setMedia(data);
            } catch (err) {
                if (active) toast.error(handleApiError(err));
            } finally {
                if (active) setMLoading(false);
            }
        };

        fetchMedia();
        return () => { active = false; };
    }, [spacePublicId, mediaToken]);

    useEffect(() => {
        if (!spacePublicId) return;
        let active = true;

        const fetchHours = async () => {
            setHLoading(true);
            try {
                const data = await BusinessHourService.list(spacePublicId);
                if (active) setBusinessHours(data);
            } catch (err) {
                if (active) toast.error(handleApiError(err));
            } finally {
                if (active) setHLoading(false);
            }
        };

        fetchHours();
        return () => { active = false; };
    }, [spacePublicId, hoursToken]);

    const retry = () => setSpaceToken((token) => token + 1);
    const reloadMedia = () => setMediaToken((token) => token + 1);
    const reloadHours = () => setHoursToken((token) => token + 1);

    const handleTabChange = (tab: string) => setActiveTab(tab as SpaceTab);

    const viewMedia = (file: SpaceMediaFile) => setMediaToView(file);

    // Cierra el visor o el registro de multimedia, el que esté abierto.
    const closeMediaModal = () => {
        setMediaToView(null);
        closeModal();
    };

    const handleMediaChanged = () => {
        reloadMedia();
        closeMediaModal();
    };

    const askDeleteMedia = (file: SpaceMediaFile) => setMediaToDelete(file);
    const cancelDeleteMedia = () => setMediaToDelete(null);

    const handleDeleteMedia = async () => {
        if (!mediaToDelete || !spacePublicId || isDeleting) return;
        setIsDeleting(true);
        try {
            const { message } = await SpaceService.removeMedia(spacePublicId)(mediaToDelete.publicId);
            toast.success(message);
            setMediaToDelete(null);
            reloadMedia();
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsDeleting(false);
        }
    };

    const handleToggleStatus = async (status: EntityStatus) => {
        if (!spacePublicId || isTogglingStatus) return;
        setIsTogglingStatus(true);
        try {
            const { data, message } = await SpaceService.toggleStatus(spacePublicId)(status);
            toast.success(message);
            setSpace(data);
        } catch (err) {
            toast.error(handleApiError(err));
        } finally {
            setIsTogglingStatus(false);
        }
    };

    const goBack = () => navigate(-1);
    const goToSucursal = () => navigate(`/company/sucursal/${space?.parent?.sucursalPublicId}`);

    const weekSchedule: DaySchedule[] = WEEK_DAYS.map((day) => {
        const hours = businessHours.filter((hour) => hour.dayOfWeek === day);
        return { day, hours, isClosed: hours.length > 0 && hours.every((hour) => hour.isClosed) };
    });

    const openPrices = businessHours.filter((hour) => !hour.isClosed).map((hour) => Number(hour.price));

    const bookingSummary = {
        minPrice: openPrices.length > 0 ? Math.min(...openPrices) : null,
        openDays: weekSchedule.filter(({ hours }) => hours.some((hour) => !hour.isClosed)).length,
        today: weekSchedule[(new Date().getDay() + 6) % 7],
    };

    usePageTour('page_space', spaceTours.page_space, !isLoading && space !== null && !activeModal);

    return {
        spacePublicId, space, media, isLoading, mLoading, hLoading, errorStatus, errorMessage, retry,
        weekSchedule, bookingSummary, businessHours, reloadHours,
        activeTab, handleTabChange, activeModal, openModal, closeModal,
        mediaToView, viewMedia, closeMediaModal, handleMediaChanged,
        uploadMedia: spacePublicId ? SpaceService.uploadMedia(spacePublicId) : undefined,
        removeMedia: spacePublicId ? SpaceService.removeMedia(spacePublicId) : undefined,
        mediaToDelete, askDeleteMedia, cancelDeleteMedia, isDeleting, handleDeleteMedia,
        isTogglingStatus, handleToggleStatus,
        goBack, goToSucursal
    };
};

export default useSpace;
