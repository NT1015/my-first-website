import { AdminForm } from "@/components/admin/admin-form";
import { Checkbox, FormSection, LocalizedField, LocalizedLinesField, SelectField, TextField } from "@/components/admin/fields";
import { ImageListInput, SingleFileInput } from "@/components/admin/media-inputs";
import { SpecsEditor } from "@/components/admin/specs-editor";
import type { Brand, Category, Product } from "@/db/schema";
import { saveProductAction } from "@/lib/actions/admin";

export function ProductForm({ product, categories, brands }: { product?: Product; categories: Category[]; brands: Brand[] }) {
  return (
    <AdminForm action={saveProductAction}>
      {product && <input type="hidden" name="id" value={product.id} />}
      <FormSection title="Əsas məlumat" description="Ad və təsvirlər üç dildə daxil edilir. AZ məcburidir, boş dil sahələri AZ mətni ilə göstərilir.">
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField label="Model" name="model" defaultValue={product?.model} required placeholder="TMG-1000/10" />
          <TextField label="Artikul (SKU)" name="sku" defaultValue={product?.sku} />
          <SelectField
            label="Kateqoriya"
            name="categoryId"
            required
            defaultValue={product?.categoryId ?? ""}
            options={[{ value: "", label: "— seçin —" }, ...categories.map((c) => ({ value: c.id, label: c.name.az }))]}
          />
          <SelectField label="Brend" name="brandId" defaultValue={product?.brandId ?? ""} options={[{ value: "", label: "— yoxdur —" }, ...brands.map((b) => ({ value: b.id, label: b.name }))]} />
        </div>
        <LocalizedField label="Məhsulun adı" name="name" value={product?.name} required />
        <TextField label="URL (slug)" name="slug" defaultValue={product?.slug} hint="Boş buraxsanız model və addan avtomatik yaradılır. Məs.: tmg-1000-10" />
        <LocalizedField label="Qısa təsvir (kartda və axtarış nəticələrində)" name="summary" value={product?.summary} multiline rows={2} />
        <LocalizedField label="Ətraflı təsvir" name="description" value={product?.description} multiline rows={7} hint="Abzasları boş sətirlə ayırın." />
        <LocalizedField label="İstifadə sahələri" name="applications" value={product?.applications} multiline rows={3} />
        <LocalizedLinesField label="Əsas xüsusiyyətlər" name="keyFeatures" value={product?.keyFeatures ?? []} />
      </FormSection>

      <FormSection title="Texniki göstəricilər" description="Cədvəl məhsul səhifəsində və PDF texniki vərəqədə göstərilir.">
        <SpecsEditor name="specs" defaultValue={product?.specs ?? []} />
      </FormSection>

      <FormSection title="Filtr parametrləri" description="Kataloqda filtr və sıralama üçün istifadə olunur. Aid deyilsə boş buraxın.">
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <TextField label="Güc (kVA)" name="powerKva" type="number" step="any" defaultValue={product?.powerKva} />
          <TextField label="Gərginlik sinfi (kV)" name="voltageKv" type="number" step="any" defaultValue={product?.voltageKv} />
          <TextField label="Soyutma" name="cooling" defaultValue={product?.cooling} placeholder="ONAN, AN..." />
          <TextField label="Faza sayı" name="phases" type="number" defaultValue={product?.phases} />
        </div>
      </FormSection>

      <FormSection title="Şəkillər və sənədlər">
        <ImageListInput name="images" label="Şəkillər (birinci şəkil əsas şəkildir)" defaultValue={product?.images ?? []} />
        <SingleFileInput
          name="datasheetUrl"
          label="Texniki pasport (PDF)"
          kind="document"
          defaultValue={product?.datasheetUrl}
          hint="PDF yüklənməsə, sayt kataloq məlumatlarından texniki vərəqəni avtomatik yaradır."
        />
      </FormSection>

      <FormSection title="Qiymət" description="Qiymət göstərilməsi məcburi deyil. Göstərilmirsə, “Qiymət sorğu ilə” yazılır.">
        <div className="grid gap-5 sm:grid-cols-3">
          <TextField label="Qiymət" name="price" type="number" step="0.01" defaultValue={product?.price} />
          <SelectField label="Valyuta" name="currency" defaultValue={product?.currency ?? "AZN"} options={["AZN", "USD", "EUR", "RUB"].map((c) => ({ value: c, label: c }))} />
          <div className="self-end">
            <Checkbox label="Qiyməti saytda göstər" name="showPrice" defaultChecked={product?.showPrice} />
          </div>
        </div>
      </FormSection>

      <FormSection title="Görünüş">
        <div className="grid gap-3 sm:grid-cols-2">
          <Checkbox label="Aktiv (saytda görünür)" name="active" defaultChecked={product?.active ?? true} />
          <Checkbox label="Seçilmiş (ana səhifədə)" name="featured" defaultChecked={product?.featured} />
          <Checkbox label="Demo məhsul" name="isDemo" defaultChecked={product?.isDemo} hint="Saytda “Demo” nişanı ilə göstərilir." />
          <TextField label="Sıra nömrəsi" name="sortOrder" type="number" defaultValue={product?.sortOrder ?? 0} />
        </div>
      </FormSection>
    </AdminForm>
  );
}
