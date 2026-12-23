import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import useCatalogActive from '../../../shared/hooks/useCatalogActive';
import { usePermission } from '../../../shared/hooks/usePermission';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import BookingService from '../service/bookingService';
import { useBookingStore } from '../store/bookingStore';
import { useEscapeKey } from './useEscapeKey';
import { emptyPaymentForm, toCents, toPaymentPayload, validatePaymentForm } from '../utils/bookingPaymentForm';
import type { AdminBookingStatus, BookingData, PaymentBookingItem, RegisterBookingPaymentForm } from '../interfaces/createBooking.interface';

const PAYABLE_STATUSES: BookingData['status'][] = ['PENDING', 'CONFIRMED'];

/** Cobro del saldo de un pago y cambio de estado de cualquiera de sus reservas. */
export const useBookingPayment = (booking: BookingData, onBookingChange: (booking: BookingData) => void, onClose: () => void) => {
    const refreshDay = useBookingStore((state) => state.refreshDay);
    const { pendingAmount } = booking.payment;

    const [form, setForm] = useState<RegisterBookingPaymentForm>(() => emptyPaymentForm(pendingAmount));
    const [showErrors, setShowErrors] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isRejectOpen, setIsRejectOpen] = useState(false);
    const [rejectTarget, setRejectTarget] = useState<PaymentBookingItem | null>(null);
    const submitting = useRef(false);
    const mounted = useRef(false);
    const { paymentTypes, isLoadingPaymentTypes, loadPaymentTypes } = useCatalogActive();
    const can = usePermission();

    const hasPending = toCents(pendingAmount) > 0;
    // El cobro se registra sobre cualquier reserva vigente del pago.
    const payableBooking = [booking, ...booking.payment.bookings].find((item) => PAYABLE_STATUSES.includes(item.status));
    const canCollect = can('payment.confirmed') && hasPending && !!payableBooking;

    useEffect(() => {
        mounted.current = true;
        if (canCollect) void loadPaymentTypes();
        return () => { mounted.current = false; };
    }, [canCollect, loadPaymentTypes]);

    const paymentOptions = paymentTypes.map((payment) => ({
        value: payment.id,
        label: payment.countryId === null ? `${payment.name} · GLOBAL` : payment.countryName ? `${payment.name} · ${payment.countryName}` : payment.name,
    }));
    const errors = validatePaymentForm(form, pendingAmount);

    const setField = <K extends keyof RegisterBookingPaymentForm>(name: K) => (value: RegisterBookingPaymentForm[K]) => {
        if (submitting.current) return;
        setForm((previous) => ({ ...previous, [name]: value }));
        setSubmitError(null);
    };

    // Una acción sobre otra reserva del pago solo actualiza el pago de la abierta.
    const applyResult = (data: BookingData) => onBookingChange(
        data.publicId === booking.publicId ? data : { ...booking, payment: data.payment },
    );

    const close = () => {
        if (!submitting.current) onClose();
    };

    useEscapeKey(onClose, !isSubmitting && !isRejectOpen);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting.current || !canCollect || !payableBooking) return;
        setShowErrors(true);
        setSubmitError(null);
        if (Object.keys(errors).length > 0) return;

        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = await BookingService.registerPayment(payableBooking.publicId, toPaymentPayload(form));
            toast.success(result.message);
            // El cobro confirma todas las reservas pendientes del pago.
            new Set(result.data.payment.bookings.map((item) => item.bookingDate)).forEach((date) => { void refreshDay(date); });
            if (mounted.current) {
                applyResult(result.data);
                setForm(emptyPaymentForm(result.data.payment.pendingAmount));
                setShowErrors(false);
            }
        } catch (error) {
            const errorMessage = handleApiError(error);
            if (mounted.current) setSubmitError(errorMessage);
            else toast.error(errorMessage);
        } finally {
            submitting.current = false;
            if (mounted.current) setIsSubmitting(false);
        }
    };

    const changeStatus = async (bookingPublicId: string, status: AdminBookingStatus) => {
        if (submitting.current) return;
        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = await BookingService.updateStatus(bookingPublicId, status);
            toast.success(result.message);
            void refreshDay(result.data.bookingDate);
            if (mounted.current) applyResult(result.data);
        } catch (error) {
            toast.error(handleApiError(error));
        } finally {
            submitting.current = false;
            if (mounted.current) {
                setIsSubmitting(false);
                setIsRejectOpen(false);
            }
        }
    };

    const askReject = (item: PaymentBookingItem) => {
        setRejectTarget(item);
        setIsRejectOpen(true);
    };

    return {
        canConfirm: can('booking.confirm'), canReject: can('booking.cancel'),
        isRejectOpen, rejectTarget, askReject, closeReject: () => setIsRejectOpen(false),
        confirmBooking: (bookingPublicId: string) => changeStatus(bookingPublicId, 'CONFIRMED'),
        rejectBooking: () => { if (rejectTarget) void changeStatus(rejectTarget.publicId, 'REJECTED'); },
        collectStatus: payableBooking?.status ?? booking.status,
        form, setField, errors: showErrors ? errors : {}, handleSubmit, close,
        isSubmitting, submitError, canCollect, hasPending,
        paymentOptions, isLoadingPaymentTypes, retryPaymentTypes: loadPaymentTypes,
    };
};

export default useBookingPayment;
