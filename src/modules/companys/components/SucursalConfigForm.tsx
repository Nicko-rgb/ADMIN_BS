import type { FormEvent } from 'react';
import { Settings, Share2, Clock, UploadCloud, X, Percent } from 'lucide-react';
import { Modal } from '../../../shared/components/Modal';
import { Button } from '../../../shared/components/Button';
import { Tabs } from '../../../shared/components/Tabs';
import { InputField, TextAreaField, CheckboxField, FormSection, FormRow, FormActions } from '../../../shared/components';
import useSucursalConfig from '../hooks/useSucursalConfig';
import type { SucursalConfigFormValues, SucursalConfigTab } from '../interfaces/sucursalConfig.interface';

interface SucursalConfigFormProps {
    onClose: () => void;
    // public_id de la sucursal a configurar — el endpoint resuelve el resto.
    sucursalPublicId: string;
    // Se llama tras guardar — la página recarga para reflejar los cambios.
    onSaved?: () => void;
    activeTab: SucursalConfigTab;
    onTabChange: (tab: SucursalConfigTab) => void;
}

// Campos de cada tab — para llevar al usuario al tab con errores al fallar el submit.
const OPERATIVO_FIELDS: (keyof SucursalConfigFormValues)[] = ['opening_time', 'closing_time', 'min_deposit_percent', 'min_price', 'features'];

/**
 * Modal de configuración de la sucursal (PUT upsert): registro si no tiene, edición si ya existe.
 * Todo opcional; apertura y cierre van juntos. El tab activo llega por props desde el hash.
 */
export const SucursalConfigForm = ({ onClose, sucursalPublicId, onSaved, activeTab, onTabChange }: SucursalConfigFormProps) => {
    const {
        form, setField, errors, allErrors,
        isLoadingDetail, isSubmitting, isEditMode, handleSubmit,
    } = useSucursalConfig({ sucursalPublicId, onClose, onSaved });

    // Al fallar el submit lleva al tab que concentra los errores.
    const handleTabSubmit = (e: FormEvent<HTMLFormElement>) => {
        if (OPERATIVO_FIELDS.some((field) => allErrors[field])) onTabChange('operativo');
        else if (Object.keys(allErrors).length > 0) onTabChange('redes');
        handleSubmit(e);
    };

    return (
        <Modal isOpen onClose={onClose} title={isEditMode ? 'Editar Configuración' : 'Configurar Sucursal'} icon={Settings}>
            
                <form onSubmit={handleTabSubmit} noValidate>
                    <Tabs
                        tabs={[
                            { key: 'operativo', label: 'Operativo', icon: Clock },
                            { key: 'redes', label: 'Redes sociales', icon: Share2 },
                        ]}
                        activeKey={activeTab}
                        onChange={(key) => onTabChange(key as SucursalConfigTab)}
                    />

                    {activeTab === 'operativo' && (
                        <div className="anim_content_in">
                            <FormSection title="Horarios (necesarios para publicar)" icon={Clock}>
                                <FormRow>
                                    <InputField name="opening_time" label="Apertura" type="time" value={form.opening_time} onChange={(e) => setField('opening_time')(e.target.value)} error={errors.opening_time} />
                                    <InputField name="closing_time" label="Cierre (00:00 = fin del día)" type="time" value={form.closing_time} onChange={(e) => setField('closing_time')(e.target.value)} error={errors.closing_time} />
                                </FormRow>
                            </FormSection>

                            <FormSection title="Adelantos del portal de reservas" icon={Percent}>
                                <FormRow>
                                    <CheckboxField name="accepts_deposit" label="Aceptas adelantos del portal de reservas" checked={form.accepts_deposit} onChange={(e) => setField('accepts_deposit')(e.target.checked)} />
                                </FormRow>
                                {form.accepts_deposit && (
                                    <FormRow>
                                        <InputField name="min_deposit_percent" label="Adelanto mínimo (%)" numberOnly="integer" value={form.min_deposit_percent} onChange={(e) => setField('min_deposit_percent')(e.target.value)} placeholder="30" error={errors.min_deposit_percent} />
                                    </FormRow>
                                )}
                            </FormSection>

                            <FormSection title="Precio y características">
                                <FormRow>
                                    <InputField name="min_price" label="Precio mínimo referencial (Opcional)" numberOnly value={form.min_price} onChange={(e) => setField('min_price')(e.target.value)} placeholder="25.00" error={errors.min_price} />
                                </FormRow>
                                <FormRow>
                                    <TextAreaField name="features" label="Características (Opcional)" value={form.features} onChange={(e) => setField('features')(e.target.value)} placeholder="Estacionamiento, Vestuarios, Ducha..." error={errors.features} />
                                </FormRow>
                            </FormSection>
                        </div>
                    )}

                    {activeTab === 'redes' && (
                        <div className="anim_content_in">
                            <FormSection title="Redes y WhatsApp" icon={Share2}>
                                <FormRow>
                                    <InputField name="social_facebook" label="Facebook (Opcional)" type="url" value={form.social_facebook} onChange={(e) => setField('social_facebook')(e.target.value)} placeholder="https://facebook.com/..." error={errors.social_facebook} />
                                    <InputField name="social_instagram" label="Instagram (Opcional)" value={form.social_instagram} onChange={(e) => setField('social_instagram')(e.target.value)} error={errors.social_instagram} />
                                </FormRow>
                                <FormRow>
                                    <InputField name="social_tiktok" label="TikTok (Opcional)" value={form.social_tiktok} onChange={(e) => setField('social_tiktok')(e.target.value)} error={errors.social_tiktok} />
                                    <InputField name="social_youtube" label="YouTube (Opcional)" value={form.social_youtube} onChange={(e) => setField('social_youtube')(e.target.value)} error={errors.social_youtube} />
                                </FormRow>
                                <FormRow>
                                    <InputField name="social_whatsapp" label="WhatsApp (Opcional)" numberOnly="integer" value={form.social_whatsapp} onChange={(e) => setField('social_whatsapp')(e.target.value)} placeholder="51987654321" error={errors.social_whatsapp} />
                                </FormRow>
                                <FormRow>
                                    <TextAreaField name="whatsapp_message" label="Mensaje de WhatsApp (Opcional)" value={form.whatsapp_message} onChange={(e) => setField('whatsapp_message')(e.target.value)} placeholder="Hola, quiero reservar..." error={errors.whatsapp_message} />
                                </FormRow>
                            </FormSection>
                        </div>
                    )}

                    <FormActions>
                        <Button text="Cancelar" icon={X} size="lg" color="secondary" type="button" onClick={onClose} />
                        <Button text={isLoadingDetail ? 'Cargando...' : isEditMode ? 'Guardar' : 'Guardar configuración'} icon={UploadCloud} size="lg" type="submit" loading={isSubmitting || isLoadingDetail} />
                    </FormActions>
                </form>
        </Modal>
    );
};

export default SucursalConfigForm;
