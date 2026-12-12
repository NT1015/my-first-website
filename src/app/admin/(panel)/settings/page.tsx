import type { Metadata } from "next";
import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, LocalizedField, TextField } from "@/components/admin/fields";
import { AdminHeader } from "@/components/admin/ui";
import { saveSettingsAction } from "@/lib/actions/admin";
import { getSiteSettings } from "@/lib/queries";
import { requireAccess } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Şirkət və əlaqə" };

export default async function SettingsPage() {
  await requireAccess("settings");
  const s = await getSiteSettings();
  return (
    <>
      <AdminHeader title="Şirkət və əlaqə məlumatları" description="Header, footer, əlaqə səhifəsi, xəritə və schema.org məlumatları buradan idarə olunur." />
      <AdminForm action={saveSettingsAction}>
        <FormSection title="Şirkət">
          <LocalizedField label="Şirkətin adı" name="companyName" value={s.companyName} required />
          <TextField label="Loqo mətni (wordmark)" name="brandMark" defaultValue={s.brandMark} required hint="Header və footerdə loqo işarəsinin yanında göstərilir." />
          <LocalizedField label="Qısa şüar" name="tagline" value={s.tagline} />
        </FormSection>
        <FormSection title="Əlaqə">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="Telefon" name="phone" defaultValue={s.phone} required />
            <TextField label="Əlavə telefon" name="phoneSecondary" defaultValue={s.phoneSecondary} />
            <TextField label="E-mail" name="email" type="email" defaultValue={s.email} required />
            <TextField label="WhatsApp nömrəsi" name="whatsapp" defaultValue={s.whatsapp} placeholder="994501234567" hint="Ölkə kodu ilə, yalnız rəqəmlər. Boş qalarsa WhatsApp göstərilmir." />
          </div>
          <LocalizedField label="Ünvan" name="address" value={s.address} />
          <LocalizedField label="İş saatları" name="hours" value={s.hours} />
        </FormSection>
        <FormSection title="Xəritə" description="Əlaqə səhifəsindəki OpenStreetMap xəritəsi üçün koordinatlar.">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="En dairəsi (latitude)" name="mapLat" type="number" step="any" defaultValue={s.mapLat} />
            <TextField label="Uzunluq dairəsi (longitude)" name="mapLng" type="number" step="any" defaultValue={s.mapLng} />
          </div>
        </FormSection>
        <FormSection title="Sosial media" description="Tam https:// ünvanı daxil edin. Boş sahələr göstərilmir.">
          <div className="grid gap-5 sm:grid-cols-2">
            <TextField label="LinkedIn" name="socials.linkedin" defaultValue={s.socials.linkedin} placeholder="https://www.linkedin.com/company/..." />
            <TextField label="Facebook" name="socials.facebook" defaultValue={s.socials.facebook} placeholder="https://www.facebook.com/..." />
            <TextField label="Instagram" name="socials.instagram" defaultValue={s.socials.instagram} placeholder="https://www.instagram.com/..." />
            <TextField label="YouTube" name="socials.youtube" defaultValue={s.socials.youtube} placeholder="https://www.youtube.com/@..." />
          </div>
        </FormSection>
        <FormSection title="Xidmətlər" description="Quraşdırma və texniki xidmət yalnız şirkət bu xidmətləri həqiqətən göstərirsə aktivləşdirilməlidir.">
          <div className="grid gap-3 sm:grid-cols-2">
            <Checkbox label="Quraşdırma xidməti" name="services.installation" defaultChecked={s.services.installation} />
            <Checkbox label="Texniki xidmət" name="services.maintenance" defaultChecked={s.services.maintenance} />
          </div>
        </FormSection>
        <FormSection title="Demo rejimi">
          <Checkbox label="Demo bildirişini göstər" name="demoMode" defaultChecked={s.demoMode} hint="Real məlumatlar daxil edildikdən sonra söndürün." />
        </FormSection>
      </AdminForm>
    </>
  );
}
