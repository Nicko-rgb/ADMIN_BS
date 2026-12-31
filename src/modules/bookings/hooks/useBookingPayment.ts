import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { BadgeCheck, BadgeX, CalendarCheck, CalendarClock, CalendarX, CircleCheck, FileImage, Info, Undo2, UserX } from 'lucide-react';
import useCatalogActive from '../../../shared/hooks/useCatalogActive';
import { usePermission } from '../../../shared/hooks/usePermission';
import { handleApiError } from '../../../shared/utils/errorHandler';
import toast from '../../../shared/utils/toast';
import BookingService from '../service/bookingService';
import { useBookingStore } from '../store/bookingStore';
import { emptyPaymentForm, toCents, toPaymentPayload, toReturnPayload, validatePaymentForm } from '../utils/bookingForms';
import { ACTIVE_STATUSES, MARKABLE_STATUSES, PAYABLE_STATUSES, RESCHEDULABLE_STATUSES } from '../utils/bookingStatus';
import type {
    BookingData, BookingDialogTarget, DetailsTarget, MenuAction, MovementTarget, PaymentBookingItem, PaymentMovementData, RegisterBookingPaymentForm,
} from '../interfaces/createBooking.interface';

/**
 * Cobro del saldo de un pago, cambio de estado de sus reservas y acciones sobre sus movimientos.
 * Sin reserva cargada no permite nada; al abrir otra reserva reinicia el formulario y los diálogos.
 */
export const useBookingPayment = (booking: BookingData | null, onBookingChange: (booking: BookingData) => void, onClose: () => void) => {
    const refreshDay = useBookingStore((state) => state.refreshDay);
    const pendingAmount = booking?.payment.pendingAmount ?? '0';

    const [formFor, setFormFor] = useState<string | null>(null);
    const [form, setForm] = useState<RegisterBookingPaymentForm>(() => emptyPaymentForm(pendingAmount));
    const [showErrors, setShowErrors] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [isBookingDialogOpen, setIsBookingDialogOpen] = useState(false);
    const [bookingDialog, setBookingDialog] = useState<BookingDialogTarget | null>(null);
    const [rescheduleTarget, setRescheduleTarget] = useState<PaymentBookingItem | null>(null);
    const [isMovementOpen, setIsMovementOpen] = useState(false);
    const [movementTarget, setMovementTarget] = useState<MovementTarget | null>(null);
    const [movementReason, setMovementReason] = useState('');
    const [isProofOpen, setIsProofOpen] = useState(false);
    const [proofTarget, setProofTarget] = useState<PaymentMovementData | null>(null);
    const [detailsTarget, setDetailsTarget] = useState<DetailsTarget | null>(null);
    const submitting = useRef(false);
    const mounted = useRef(false);
    const openBookingId = useRef<string | null>(null);
    const { paymentTypes, isLoadingPaymentTypes, loadPaymentTypes } = useCatalogActive();
    const can = usePermission();

    if (booking && booking.publicId !== formFor) {
        setFormFor(booking.publicId);
        setForm(emptyPaymentForm(booking.payment.pendingAmount));
        setShowErrors(false);
        setSubmitError(null);
        setIsBookingDialogOpen(false);
        setIsMovementOpen(false);
        setIsProofOpen(false);
        setRescheduleTarget(null);
        setDetailsTarget(null);
    }

    const hasPending = toCents(pendingAmount) > 0;
    // El cobro se registra sobre cualquier reserva del pago que admita cobros.
    const payableBooking = booking ? [booking, ...booking.payment.bookings].find((item) => PAYABLE_STATUSES.includes(item.status)) : undefined;
    const canCollect = can('payment.confirmed') && hasPending && !!payableBooking;
    const surplus = (toCents(booking?.payment.paidAmount ?? '0') - toCents(booking?.payment.totalAmount ?? '0')) / 100;
    const canReturn = can('payment.refused') && surplus > 0;

    useEffect(() => {
        openBookingId.current = booking?.publicId ?? null;
    });

    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; };
    }, []);

    useEffect(() => {
        if (canCollect || canReturn) void loadPaymentTypes();
    }, [canCollect, canReturn, loadPaymentTypes]);

    // La respuesta solo se aplica si sigue abierta la reserva que la pidió.
    const isStillOpen = (bookingPublicId: string) => mounted.current && openBookingId.current === bookingPublicId;

    const paymentOptions = paymentTypes.map((payment) => ({
        value: payment.id,
        label: payment.countryId === null ? `${payment.name} · GLOBAL` : payment.countryName ? `${payment.name} · ${payment.countryName}` : payment.name,
    }));
    const errors = canReturn
        ? (form.payment_type_id ? {} : { payment_type_id: 'Selecciona un tipo de pago' })
        : validatePaymentForm(form, pendingAmount);

    const setField = <K extends keyof RegisterBookingPaymentForm>(name: K) => (value: RegisterBookingPaymentForm[K]) => {
        if (submitting.current) return;
        setForm((previous) => ({ ...previous, [name]: value }));
        setSubmitError(null);
    };

    // Una acción sobre otra reserva del pago solo actualiza el pago de la abierta.
    const applyResult = (opened: BookingData, data: BookingData) => onBookingChange(
        data.publicId === opened.publicId ? data : { ...opened, payment: data.payment },
    );

    const close = () => {
        if (!submitting.current) onClose();
    };

    // Registra el cobro del saldo o, si sobra dinero, la devolución del sobrante.
    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (submitting.current || !booking || !(canReturn || (canCollect && payableBooking))) return;
        setShowErrors(true);
        setSubmitError(null);
        if (Object.keys(errors).length > 0) return;

        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = canReturn
                ? await BookingService.returnSurplus(booking.publicId, toReturnPayload(form))
                : await BookingService.registerPayment(payableBooking!.publicId, toPaymentPayload(form));
            toast.success(result.message);
            // El cobro confirma todas las reservas pendientes del pago.
            new Set(result.data.payment.bookings.map((item) => item.bookingDate)).forEach((date) => { void refreshDay(date); });
            if (isStillOpen(booking.publicId)) {
                applyResult(booking, result.data);
                setForm(emptyPaymentForm(result.data.payment.pendingAmount));
                setShowErrors(false);
            }
        } catch (error) {
            const errorMessage = handleApiError(error);
            if (isStillOpen(booking.publicId)) setSubmitError(errorMessage);
            else toast.error(errorMessage);
        } finally {
            submitting.current = false;
            if (mounted.current) setIsSubmitting(false);
        }
    };

    // Refresca en el calendario los días del pago y actualiza el detalle si sigue abierto.
    const applyActionResult = (data: BookingData) => {
        new Set(data.payment.bookings.map((item) => item.bookingDate)).forEach((date) => { void refreshDay(date); });
        if (booking && isStillOpen(booking.publicId)) applyResult(booking, data);
    };

    // Cambio de estado de una reserva o un movimiento; cierra los diálogos al terminar.
    const runAction = async (request: () => Promise<{ data: BookingData; message: string }>) => {
        if (submitting.current || !booking) return;
        submitting.current = true;
        setIsSubmitting(true);
        try {
            const result = await request();
            toast.success(result.message);
            applyActionResult(result.data);
        } catch (error) {
            toast.error(handleApiError(error));
        } finally {
            submitting.current = false;
            if (mounted.current) {
                setIsSubmitting(false);
                setIsBookingDialogOpen(false);
                setIsMovementOpen(false);
            }
        }
    };

    const askBookingStatus = (target: BookingDialogTarget) => {
        setBookingDialog(target);
        setIsBookingDialogOpen(true);
    };

    const askMovement = (target: MovementTarget) => {
        setMovementTarget(target);
        setMovementReason('');
        setIsMovementOpen(true);
    };

    const bookingActions = (item: PaymentBookingItem): MenuAction[] => [
        { text: 'Ver detalle', icon: Info, variant: 'view', isVisible: true, onClick: () => setDetailsTarget({ kind: 'booking', publicId: item.publicId }) },
        { text: 'Confirmar', icon: CalendarCheck, variant: 'confirm', isVisible: can('booking.confirm') && item.status === 'PENDING', onClick: () => void runAction(() => BookingService.updateStatus(item.publicId, 'CONFIRMED')) },
        { text: 'Completada', icon: CircleCheck, variant: 'complete', isVisible: can('booking.confirm') && MARKABLE_STATUSES.includes(item.status), onClick: () => void runAction(() => BookingService.updateStatus(item.publicId, 'COMPLETED')) },
        { text: 'No asistió', icon: UserX, variant: 'no_show', isVisible: can('booking.confirm') && MARKABLE_STATUSES.includes(item.status), onClick: () => askBookingStatus({ item, status: 'NO_SHOW' }) },
        { text: 'Reprogramar', icon: CalendarClock, variant: 'reschedule', isVisible: can('booking.confirm') && RESCHEDULABLE_STATUSES.includes(item.status), onClick: () => setRescheduleTarget(item) },
        { text: 'Rechazar reserva', icon: CalendarX, variant: 'reject', isVisible: can('booking.cancel') && ACTIVE_STATUSES.includes(item.status), onClick: () => askBookingStatus({ item, status: 'REJECTED' }) },
    ].filter((action) => action.isVisible);

    const movementActions = (movement: PaymentMovementData): MenuAction[] => [
        { text: 'Ver detalle', icon: Info, variant: 'view', isVisible: true, onClick: () => setDetailsTarget({ kind: 'movement', publicId: movement.publicId }) },
        { text: 'Ver comprobante', icon: FileImage, variant: 'view', isVisible: !!movement.proofUrl, onClick: () => { setProofTarget(movement); setIsProofOpen(true); } },
        { text: 'Aprobar pago', icon: BadgeCheck, variant: 'confirm', isVisible: !movement.gateway && can('payment.confirmed') && movement.status === 'AWAITING_APPROVAL', onClick: () => void runAction(() => BookingService.updateMovementStatus(movement.publicId, 'PAID')) },
        { text: 'Rechazar comprobante', icon: BadgeX, variant: 'reject', isVisible: !movement.gateway && can('payment.refused') && movement.status === 'AWAITING_APPROVAL', onClick: () => askMovement({ movement, status: 'FAILED' }) },
        { text: 'Reembolsar', icon: Undo2, variant: 'refund', isVisible: can('payment.refused') && movement.direction === 'IN' && movement.status === 'PAID', onClick: () => askMovement({ movement, status: 'REFUNDED' }) },
    ].filter((action) => action.isVisible);

    return {
        confirmsOthers: !!booking?.payment.bookings.some((item) => item.status === 'PENDING'),
        surplus, canReturn,
        bookingActions, movementActions,
        isBookingDialogOpen, bookingDialog, closeBookingDialog: () => setIsBookingDialogOpen(false),
        confirmBookingDialog: () => {
            if (bookingDialog) void runAction(() => BookingService.updateStatus(bookingDialog.item.publicId, bookingDialog.status));
        },
        rescheduleTarget, closeReschedule: () => setRescheduleTarget(null),
        // La fecha anterior se refresca aparte: el resultado ya trae la nueva.
        applyRescheduled: (data: BookingData) => {
            if (rescheduleTarget) void refreshDay(rescheduleTarget.bookingDate);
            applyActionResult(data);
        },
        isProofOpen, proofTarget, closeProof: () => setIsProofOpen(false),
        detailsTarget, closeDetails: () => setDetailsTarget(null),
        isMovementOpen, movementTarget, movementReason, setMovementReason, closeMovement: () => setIsMovementOpen(false),
        submitMovement: () => {
            if (movementTarget) void runAction(() => BookingService.updateMovementStatus(movementTarget.movement.publicId, movementTarget.status, movementReason.trim()));
        },
        collectStatus: payableBooking?.status ?? booking?.status ?? 'PENDING',
        form, setField, errors: showErrors ? errors : {}, handleSubmit, close,
        isSubmitting, submitError, canCollect, hasPending,
        paymentOptions, isLoadingPaymentTypes, retryPaymentTypes: loadPaymentTypes,
    };
};

export default useBookingPayment;
