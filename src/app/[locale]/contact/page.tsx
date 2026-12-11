import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { ContactForm } from "@/components/forms/contact-form";
import { PageHero } from "@/components/site/page-hero";
import { SocialLinks } from "@/components/site/social-links";
import { IMAGES } from "@/db/seed-data";
import { loc } from "@/lib/i18n-utils";
import { pageContext, type LocaleParams } from "@/lib/page-context";
import { buildMetadata } from "@/lib/seo";

export async function generateMetadata({ params }: LocaleParams): Promise<Metadata> {
  const { locale, dict, companyName } = await pageContext(params);
  return buildMetadata({ locale, path: "/contact", title: dict.meta.contactTitle, description: dict.meta.contactDescription, siteName: companyName });
}

export default async function ContactPage({ params }: LocaleParams) {
  const { locale, dict, settings, p } = await pageContext(params);
  const c = dict.contact;
  const d = 0.01;
  const bbox = [settings.mapLng - d, settings.mapLat - d * 0.6, settings.mapLng + d, settings.mapLat + d * 0.6].join(",");
  const mapSrc = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${settings.mapLat},${settings.mapLng}`;
  const tel = (s: string) => `tel:${s.replace(/[^+\d]/g, "")}`;
  const hasSocial = Object.values(settings.socials).some((s) => /^https:\/\//.test(s));

  const rows = [
    { icon: Phone, label: c.phone, content: (
      <>
        <a href={tel(settings.phone)} className="hover:text-volt-600">{settings.phone}</a>
        {settings.phoneSecondary && <><br /><a href={tel(settings.phoneSecondary)} className="hover:text-volt-600">{settings.phoneSecondary}</a></>}
      </>
    ) },
    { icon: Mail, label: c.email, content: <a href={`mailto:${settings.email}`} className="hover:text-volt-600">{settings.email}</a> },
    ...(settings.whatsapp
      ? [{ icon: MessageCircle, label: c.whatsapp, content: (
          <a href={`https://wa.me/${settings.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="hover:text-volt-600">{c.writeWhatsapp}</a>
        ) }]
      : []),
    { icon: MapPin, label: c.address, content: loc(settings.address, locale) },
    { icon: Clock, label: c.hours, content: loc(settings.hours, locale) },
  ];

  return (
    <>
      <PageHero title={c.title} intro={c.intro} image={IMAGES.panelTesting} crumbs={[{ label: dict.nav.home, href: p("") }, { label: c.title }]} />
      <section className="py-16 lg:py-24">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <h2 className="text-2xl font-semibold">{c.infoTitle}</h2>
            <dl className="mt-8 divide-y divide-steel-200 border-y border-steel-200">
              {rows.map(({ icon: Icon, label, content }) => (
                <div key={label} className="flex gap-5 py-5">
                  <Icon className="mt-0.5 size-5 shrink-0 text-volt-600" strokeWidth={1.5} aria-hidden />
                  <div>
                    <dt className="text-[0.8rem] text-steel-500">{label}</dt>
                    <dd className="mt-1 text-[1.02rem] text-navy-900">{content}</dd>
                  </div>
                </div>
              ))}
            </dl>
            {hasSocial && (
              <div className="mt-8">
                <p className="text-[0.8rem] text-steel-500">{c.social}</p>
                <SocialLinks socials={settings.socials} tone="dark" className="mt-3" />
              </div>
            )}
          </div>
          <div className="border border-steel-200 p-6 sm:p-10 lg:col-span-7">
            <h2 className="text-2xl font-semibold">{c.formTitle}</h2>
            <div className="mt-8">
              <ContactForm
                locale={locale}
                dict={{ fields: c.fields, submit: c.submit, success: c.success, sending: dict.quote.sending }}
                validation={dict.validation}
                requiredLabel={dict.common.required}
              />
            </div>
          </div>
        </div>
      </section>
      <section aria-label={c.map} className="border-t border-steel-200">
        <iframe
          title={c.map}
          src={mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="block h-[420px] w-full grayscale-[0.4]"
        />
      </section>
    </>
  );
}
