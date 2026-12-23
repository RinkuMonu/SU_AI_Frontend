import { notFound } from 'next/navigation';
import { legalData } from '@/data/legal';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ScrollToHash } from '@/components/ScrollToHash';
import React from 'react';
import Link from 'next/link';
import { 
  Building2, 
  Mail, 
  Phone, 
  MapPin, 
  Globe, 
  Calendar, 
  ShieldCheck, 
  FileText, 
  ArrowLeft,
  ChevronRight,
  ExternalLink,
  Info
} from 'lucide-react';

export function generateStaticParams() {
  return legalData.policies.map((policy) => ({
    slug: policy.slug,
  }));
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const policy = legalData.policies.find((p) => p.slug === resolvedParams.slug);

  if (!policy) {
    notFound();
  }

  const navPolicies = legalData.policies.filter(
    (p, index, self) =>
      self.findIndex((t) => t.slug === p.slug) === index &&
      p.slug !== 'terms-and-conditions' &&
      p.slug !== 'cookies-policy' &&
      p.slug !== 'cancellation-and-refund-policy'
  );

  return (
    <main className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-white dark:bg-none dark:bg-[#0a0b0e] text-slate-900 dark:text-slate-100 selection:bg-pink-500/20 dark:selection:bg-brand-purple/30 selection:text-slate-900 dark:selection:text-white relative overflow-x-hidden">
      <ScrollToHash />
      <Navbar />

      {/* Background Gradients */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 -left-40 w-72 sm:w-96 h-72 sm:h-96 bg-purple-200/40 dark:bg-purple-600/10 rounded-full blur-[120px] sm:blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-72 sm:w-96 h-72 sm:h-96 bg-blue-200/40 dark:bg-blue-600/10 rounded-full blur-[120px] sm:blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-72 sm:w-96 h-72 sm:h-96 bg-pink-200/40 dark:bg-pink-600/10 rounded-full blur-[120px] sm:blur-[140px]" />
      </div>

      <div className="relative z-10 pt-20 pb-12 sm:pt-24 sm:pb-16 lg:pt-28 lg:pb-20 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        
        {/* Breadcrumb & Navigation */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 sm:gap-4 mb-5 sm:mb-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white transition-colors w-fit shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          {/* Quick legal tabs */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 py-1">
            {navPolicies.map((p) => (
              <Link
                key={p.slug}
                href={`/legal/${p.slug}`}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 ${
                  p.slug === policy.slug
                    ? 'bg-gradient-to-r from-orange-500 via-pink-500 to-purple-600 text-white shadow-lg shadow-pink-500/25'
                    : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 shadow-2xs dark:bg-white/5 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/10 dark:border-white/5 dark:shadow-none'
                }`}
              >
                {p.title.replace('DhandaGrow AI ', '')}
              </Link>
            ))}
          </div>
        </div>

        {/* Hero Header Card */}
        <div className="bg-gradient-to-b from-white to-slate-50/90 dark:from-white/[0.07] dark:to-white/[0.02] border border-slate-200/90 dark:border-white/10 rounded-2xl sm:rounded-3xl p-4 sm:p-7 md:p-10 mb-6 sm:mb-10 shadow-xl shadow-slate-200/60 dark:shadow-none relative overflow-hidden backdrop-blur-xl">
          <div className="absolute top-0 right-0 w-48 sm:w-80 h-48 sm:h-80 bg-gradient-to-bl from-pink-500/10 via-purple-500/10 to-transparent rounded-full blur-3xl pointer-events-none" />

          <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3 sm:mb-4">
            <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-pink-50 border border-pink-200 text-pink-600 dark:bg-pink-500/10 dark:border-pink-500/20 dark:text-pink-400 text-[11px] sm:text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" /> Official Legal Document
            </span>
            {policy.lastUpdated && (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-slate-100 border border-slate-200 text-slate-700 dark:bg-white/5 dark:border-white/10 dark:text-slate-300 text-[11px] sm:text-xs font-medium">
                <Calendar className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400 shrink-0" /> Effective & Last Updated: {policy.lastUpdated}
              </span>
            )}
            {policy.poweredBy && (
              <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-purple-700 dark:bg-purple-500/10 dark:border-purple-500/20 dark:text-purple-300 text-[11px] sm:text-xs font-medium">
                <Building2 className="w-3.5 h-3.5 shrink-0" /> Powered by {policy.poweredBy}
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-2.5 sm:mb-4 break-words">
            {policy.title}
          </h1>

          <p className="text-xs sm:text-base md:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-4xl font-normal break-words">
            {policy.content.introduction}
          </p>
        </div>

        {/* Main Grid: Sidebar Table of Contents + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          
          {/* Left / Sidebar Table of Contents */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 space-y-6 order-1">
            <div className="bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-5 backdrop-blur-xl shadow-lg shadow-slate-200/50 dark:shadow-none">
              <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-200 dark:border-white/10">
                <FileText className="w-4 h-4 text-pink-600 dark:text-pink-400 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white tracking-wide uppercase">Table of Contents</h3>
                <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 dark:bg-white/10 dark:text-slate-300 font-mono">
                  {policy.content.sections.length} sections
                </span>
              </div>

              <div className="max-h-60 lg:max-h-[calc(100vh-220px)] overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                {policy.content.sections.map((sec, idx) => (
                  <a
                    key={idx}
                    href={`#section-${sec.number || idx + 1}`}
                    className="group flex items-start gap-2.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100/80 dark:text-slate-400 dark:hover:text-white dark:hover:bg-white/5 transition-all leading-snug"
                  >
                    <span className="font-mono text-pink-600 group-hover:text-pink-700 dark:text-pink-400 shrink-0 font-medium dark:group-hover:text-pink-300">
                      {String(sec.number || idx + 1).padStart(2, '0')}.
                    </span>
                    <span className="line-clamp-1">{sec.title}</span>
                  </a>
                ))}
              </div>
            </div>

            {/* Company / Contact Details Card */}
            {policy.company && (
              <div className="bg-gradient-to-br from-purple-50 via-white to-pink-50/40 dark:from-purple-950/30 dark:via-white/[0.02] dark:to-white/[0.01] border border-purple-200/80 dark:border-purple-500/20 rounded-2xl p-5 backdrop-blur-xl shadow-lg shadow-purple-100/50 dark:shadow-none">
                <div className="flex items-center gap-2 mb-3 text-purple-700 dark:text-purple-300 text-xs font-bold uppercase tracking-wider">
                  <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400" /> Company Contact
                </div>
                <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
                  <div className="font-semibold text-slate-900 dark:text-white text-sm">
                    {policy.company.name}
                  </div>
                  <div className="flex items-start gap-2 text-slate-600 dark:text-slate-400">
                    <MapPin className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0 mt-0.5" />
                    <span className="min-w-0 break-words">{policy.company.address}</span>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Mail className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <a href={`mailto:${policy.company.email}`} className="text-purple-700 dark:text-purple-300 hover:underline break-all min-w-0">
                      {policy.company.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <a href={`tel:${policy.company.mobile}`} className="text-purple-700 dark:text-purple-300 hover:underline">
                      {policy.company.mobile}
                    </a>
                  </div>
                  <div className="flex items-center gap-2 min-w-0">
                    <Globe className="w-4 h-4 text-purple-600 dark:text-purple-400 shrink-0" />
                    <a href={policy.website || 'https://dhandagrow.com'} target="_blank" rel="noopener noreferrer" className="text-purple-700 dark:text-purple-300 hover:underline flex items-center gap-1 break-all min-w-0">
                      {policy.website || 'https://dhandagrow.com'}
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </aside>

          {/* Right: Sections Body */}
          <article className="lg:col-span-8 space-y-5 sm:space-y-6 order-2">
            {policy.content.sections.map((section, index) => {
              const secNumber = section.number || index + 1;
              return (
                <section
                  key={index}
                  id={`section-${secNumber}`}
                  className="bg-white dark:bg-white/[0.03] border border-slate-200/90 dark:border-white/10 rounded-2xl p-4 sm:p-6 md:p-8 backdrop-blur-md hover:border-pink-200 dark:hover:border-white/20 transition-all scroll-mt-24 shadow-md shadow-slate-200/50 dark:shadow-none group"
                >
                  <div className="flex items-baseline gap-2.5 sm:gap-3 mb-3 sm:mb-4 border-b border-slate-100 dark:border-white/5 pb-3">
                    <span className="font-mono text-sm sm:text-base font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-pink-600 dark:from-orange-400 dark:to-pink-500 shrink-0">
                      {String(secNumber).padStart(2, '0')}.
                    </span>
                    <h2 className="text-base sm:text-xl md:text-2xl font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-pink-600 dark:group-hover:text-pink-300 transition-colors break-words min-w-0">
                      {section.title}
                    </h2>
                  </div>

                  {section.content && (
                    <div className="text-slate-700 dark:text-slate-300 leading-relaxed text-xs sm:text-sm md:text-base whitespace-pre-line space-y-3 font-normal break-words">
                      {section.content}
                    </div>
                  )}

                  {/* Section 2 Plans Table for Credit Policy */}
                  {policy.slug === 'credit-policy' && secNumber === 2 && (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                      <table className="w-full min-w-[460px] text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold">
                            <th className="py-3 px-4">Plan</th>
                            <th className="py-3 px-4">Subscription charge</th>
                            <th className="py-3 px-4">Monthly credits</th>
                            <th className="py-3 px-4">Signup bonus</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                          <tr>
                            <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">Pro</td>
                            <td className="py-3 px-4 text-orange-600 dark:text-orange-400 font-medium">₹799 / month</td>
                            <td className="py-3 px-4 font-bold">300</td>
                            <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">50 credits once</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">Pro+</td>
                            <td className="py-3 px-4 text-orange-600 dark:text-orange-400 font-medium">₹2,999 / month</td>
                            <td className="py-3 px-4 font-bold">1,500</td>
                            <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">50 credits once</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">Business</td>
                            <td className="py-3 px-4 text-orange-600 dark:text-orange-400 font-medium">₹4,999 / month</td>
                            <td className="py-3 px-4 font-bold">2,500</td>
                            <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">50 credits once</td>
                          </tr>
                          <tr>
                            <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">Business Premium</td>
                            <td className="py-3 px-4 text-orange-600 dark:text-orange-400 font-medium">₹9,999 / month</td>
                            <td className="py-3 px-4 font-bold">2,500</td>
                            <td className="py-3 px-4 text-emerald-600 dark:text-emerald-400 font-medium">50 credits once</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Section 3 Service-Wise Charges Table for Credit Policy */}
                  {policy.slug === 'credit-policy' && secNumber === 3 && (
                    <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 dark:border-white/10 bg-slate-50/50 dark:bg-white/[0.02]">
                      <table className="w-full text-left text-xs sm:text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-white/10 bg-slate-100/80 dark:bg-white/5 text-slate-700 dark:text-slate-300 font-semibold">
                            <th className="py-3 px-4">AI service</th>
                            <th className="py-3 px-4">Credit charge</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200/80 dark:divide-white/5 text-slate-700 dark:text-slate-200">
                          {[
                            { name: "AI Post Maker / Content Create", rate: "3 credits per generation" },
                            { name: "AI Image Generator", rate: "4 credits per generation" },
                            { name: "AI Content + Image", rate: "3 credits per generation" },
                            { name: "AI Photoshop", rate: "2 credits per generation" },
                            { name: "AI Reel Maker", rate: "5 credits per generation" },
                            { name: "AI Website Builder", rate: "2 credits per billable AI action" },
                            { name: "AI Advertisement Maker", rate: "3 credits per generation*" },
                            { name: "AI Marketing Agent", rate: "5 credits per task*" },
                            { name: "Social Media Calendar", rate: "5 credits per calendar*" },
                            { name: "Indian Festival Engine", rate: "3 credits per campaign*" },
                            { name: "Instagram DM AI", rate: "1 credit per short AI reply*" },
                            { name: "AI Review Manager", rate: "1 credit per short AI reply*" },
                            { name: "AI Brand Brain", rate: "5 credits per task*" },
                            { name: "UNI AI", rate: "3 credits per response*" },
                            { name: "Business Analytics", rate: "0–2 credits per AI report*" },
                            { name: "Leads CRM / Product Catalogue", rate: "0–2 credits per AI action" },
                            { name: "AI Photoshoot / AI Avatar & Actor", rate: "Custom / As per plan" },
                          ].map((row, rIdx) => (
                            <tr key={rIdx} className="hover:bg-slate-100/60 dark:hover:bg-white/[0.03]">
                              <td className="py-2.5 px-4 font-medium text-slate-800 dark:text-slate-200">{row.name}</td>
                              <td className="py-2.5 px-4 font-mono font-bold text-pink-600 dark:text-pink-400">{row.rate}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <div className="p-3 text-[11px] text-slate-600 dark:text-slate-400 border-t border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/[0.01]">
                        The displayed credit cost is shown before you start a chargeable action. Normal CRM/catalogue record management is not charged unless an AI feature is used.
                      </div>
                    </div>
                  )}

                  {/* Render standard items for non-table sections or non-credit-policy */}
                  {!(policy.slug === 'credit-policy' && (secNumber === 2 || secNumber === 3)) && section.items && section.items.length > 0 && (
                    <ul className="space-y-2.5 mt-4 text-slate-700 dark:text-slate-300 text-xs sm:text-sm md:text-base">
                      {section.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-start gap-2.5 sm:gap-3 leading-relaxed">
                          <div className="mt-2 w-1.5 h-1.5 rounded-full bg-gradient-to-r from-pink-500 to-purple-500 shrink-0 shadow-sm" />
                          <span className="min-w-0 break-words">{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              );
            })}

            {/* Closing Note Banner */}
            <div className="p-5 sm:p-6 rounded-2xl bg-gradient-to-r from-slate-100/90 via-slate-50 to-white dark:from-white/[0.05] dark:via-white/[0.02] dark:to-transparent border border-slate-200 dark:border-white/10 text-center text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
              <p className="font-medium text-slate-900 dark:text-slate-300 mb-1">End of {policy.title}</p>
              <p>For questions or assistance regarding this document, contact <a href="mailto:support@dhandagrow.com" className="text-pink-600 dark:text-pink-400 hover:underline">support@dhandagrow.com</a></p>
            </div>
          </article>
        </div>

      </div>

      <Footer />
    </main>
  );
}
