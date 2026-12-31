import React from 'react';
import { notFound } from 'next/navigation';
import { blogPosts } from '@/data/blog';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { ShareBar } from '@/components/blog/ShareBar';
import { CurrentDateText } from '@/components/blog/CurrentDateText';
import type { BlogPost } from '@/data/blog';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowLeft,
  Clock,
  Sparkles,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
  Zap,
  Bookmark,
  Calendar,
} from 'lucide-react';
import { Button } from '@/components/ui/button';

function getPostReadTime(post: BlogPost): string {
  const parts: string[] = [
    post.title,
    post.subtitle ?? '',
    post.content,
    ...(post.keyTakeaways ?? []),
    ...(post.conclusion?.paragraphs ?? []),
  ];

  for (const section of post.sections ?? []) {
    if (section.heading) parts.push(section.heading);
    if (section.subheading) parts.push(section.subheading);
    if (section.paragraphs) parts.push(...section.paragraphs);
    if (section.bullets) parts.push(...section.bullets);
    if (section.checklist) parts.push(...section.checklist);
    if (section.callout?.title) parts.push(section.callout.title);
    if (section.callout?.text) parts.push(section.callout.text);
  }

  const wordCount = parts
    .join(' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = await params;
  const post = blogPosts.find((p) => p.slug === resolvedParams.slug);

  if (!post) {
    notFound();
  }

  const readTime = getPostReadTime(post);

  return (
    <main className="min-h-screen bg-[#f8f9fc] dark:bg-[#0b1120] selection:bg-purple-500/20 selection:text-purple-900 dark:selection:text-purple-200 relative overflow-x-clip">
      <Navbar />

      {/* Subtle brand ambient glow */}
      <div className="absolute top-0 inset-x-0 h-[420px] pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-[780px] h-[360px] bg-gradient-to-r from-[#7d36fa]/12 via-[#f0449b]/10 to-[#fc9a5d]/10 dark:from-[#7d36fa]/20 dark:via-[#f0449b]/15 dark:to-[#fc9a5d]/10 rounded-full blur-[110px]" />
      </div>

      <article className="pt-24 sm:pt-28 pb-16 relative z-10">
        {/* Compact Editorial Header */}
        <header className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-10">
          {/* Top Navigation & Meta Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <Link
              href="/#blog"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#7d36fa] dark:hover:text-[#fc9a5d] transition-colors group"
            >
              <ArrowLeft className="w-4 h-4 transition-transform duration-200 group-hover:-translate-x-1" />
              <span>Back to all insights</span>
            </Link>

            <div className="flex flex-wrap items-center gap-2.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 border border-purple-500/20 text-[#7d36fa] dark:text-purple-300 font-semibold uppercase tracking-wider text-[11px]">
                <Sparkles className="w-3 h-3 text-[#f0449b]" />
                {post.category}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10">
                <Clock className="w-3.5 h-3.5 text-[#7d36fa] dark:text-purple-400" />
                {readTime}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10">
                <Calendar className="w-3.5 h-3.5 text-[#f0449b] dark:text-pink-400" />
                <CurrentDateText fallback={post.date} />
              </span>
            </div>
          </div>

          {/* Article Title */}
          <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-bold text-slate-900 dark:text-white tracking-tight leading-[1.18] mb-4">
            {post.title}
          </h1>

          {/* Subtitle */}
          {post.subtitle && (
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300/90 font-normal leading-relaxed max-w-3xl">
              {post.subtitle}
            </p>
          )}
        </header>

        {/* Featured Banner Image */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mb-10 sm:mb-12">
          <div className="relative aspect-[16/9] rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-white/10 shadow-lg dark:shadow-black/40 group bg-slate-900">
            <Image
              src={post.image}
              alt={post.title}
              fill
              sizes="(max-width: 1024px) 100vw, 896px"
              className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              priority
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent pointer-events-none" />
          </div>
        </div>

        {/* Article Body Container */}
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Key Takeaways Box */}
          {post.keyTakeaways && post.keyTakeaways.length > 0 && (
            <div className="mb-10 p-6 sm:p-7 rounded-2xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 shadow-xs">
              <div className="flex items-center gap-2.5 text-slate-900 dark:text-white font-bold text-base sm:text-lg mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-[#7d36fa] to-[#f0449b] flex items-center justify-center text-white shadow-sm">
                  <Sparkles className="w-4 h-4" />
                </div>
                <span>Key Strategic Takeaways</span>
              </div>

              <div className="space-y-3">
                {post.keyTakeaways.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700 dark:text-slate-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#7d36fa] dark:text-purple-400 shrink-0 mt-1" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Key Stats Highlights Grid */}
          {post.stats && post.stats.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4 mb-12">
              {post.stats.map((stat, idx) => (
                <div
                  key={idx}
                  className="bg-white dark:bg-[#111827] rounded-2xl p-4 sm:p-5 border border-slate-200/80 dark:border-white/10 hover:border-purple-400/50 dark:hover:border-purple-500/40 transition-colors text-center flex flex-col items-center justify-center"
                >
                  <span className="text-2xl sm:text-3xl font-extrabold bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#7d36fa] bg-clip-text text-transparent tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-[11px] font-bold text-slate-900 dark:text-slate-100 mt-1.5 uppercase tracking-wider">
                    {stat.label}
                  </span>
                  {stat.description && (
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                      {stat.description}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Main Structured Sections */}
          <div className="space-y-10 sm:space-y-12 text-slate-800 dark:text-slate-200">
            {post.sections &&
              post.sections.map((section, sIdx) => (
                <section key={sIdx} className="space-y-4 sm:space-y-5">
                  {section.heading && (
                    <div className="pt-1">
                      <div className="h-1 w-9 rounded-full bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#7d36fa] mb-3" />
                      <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white tracking-tight leading-snug">
                        {section.heading}
                      </h2>
                      {section.subheading && (
                        <p className="text-sm sm:text-base font-semibold text-[#7d36fa] dark:text-purple-400 mt-1">
                          {section.subheading}
                        </p>
                      )}
                    </div>
                  )}

                  {section.paragraphs &&
                    section.paragraphs.map((p, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-base sm:text-[17px] leading-[1.78] text-slate-700 dark:text-slate-300 font-normal"
                      >
                        {p}
                      </p>
                    ))}

                  {/* Callout Box */}
                  {section.callout && (
                    <div
                      className={`p-5 sm:p-6 rounded-2xl border my-5 ${
                        section.callout.type === 'quote'
                          ? 'bg-purple-50/70 dark:bg-[#161f33] border-purple-200 dark:border-purple-500/30 border-l-4 border-l-[#7d36fa] text-purple-950 dark:text-purple-100 italic text-base sm:text-lg'
                          : section.callout.type === 'warning'
                          ? 'bg-amber-50/80 dark:bg-amber-950/30 border-amber-200 dark:border-amber-500/30 border-l-4 border-l-amber-500 text-amber-950 dark:text-amber-100'
                          : 'bg-emerald-50/80 dark:bg-emerald-950/30 border-emerald-200 dark:border-emerald-500/30 border-l-4 border-l-emerald-500 text-emerald-950 dark:text-emerald-100'
                      }`}
                    >
                      {section.callout.title && (
                        <div className="flex items-center gap-2 font-sans font-bold text-xs uppercase tracking-wider mb-2 not-italic text-slate-900 dark:text-white">
                          <Lightbulb className="w-4 h-4 text-amber-500 shrink-0" />
                          <span>{section.callout.title}</span>
                        </div>
                      )}
                      <p className="leading-relaxed text-sm sm:text-base font-medium">
                        {section.callout.text}
                      </p>
                    </div>
                  )}

                  {/* Bullet Points */}
                  {section.bullets && (
                    <div className="space-y-3 pl-1 my-4">
                      {section.bullets.map((bullet, bIdx) => (
                        <div
                          key={bIdx}
                          className="flex items-start gap-3 text-base text-slate-700 dark:text-slate-300 leading-relaxed"
                        >
                          <div className="w-2 h-2 rounded-full bg-gradient-to-r from-[#fc9a5d] to-[#f0449b] shrink-0 mt-2.5" />
                          <div>{bullet}</div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Checklist / Framework Steps */}
                  {section.checklist && (
                    <div className="space-y-3 my-5">
                      {section.checklist.map((item, cIdx) => (
                        <div
                          key={cIdx}
                          className="p-4 rounded-xl bg-white dark:bg-[#111827] border border-slate-200/80 dark:border-white/10 hover:border-purple-400/50 dark:hover:border-purple-500/40 transition-colors flex items-start gap-3.5"
                        >
                          <div className="w-6 h-6 rounded-lg bg-purple-500/10 dark:bg-purple-500/20 text-[#7d36fa] dark:text-purple-300 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                            {cIdx + 1}
                          </div>
                          <div className="text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-snug font-medium">
                            {item}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              ))}
          </div>

          {/* Conclusion Section */}
          {post.conclusion && (
            <div className="mt-12 pt-8 border-t border-slate-200/80 dark:border-white/10">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 dark:bg-purple-500/20 text-[#7d36fa] dark:text-purple-300 text-xs font-bold uppercase tracking-wider mb-3">
                <Bookmark className="w-3.5 h-3.5" />
                <span>Conclusion</span>
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-3 tracking-tight">
                {post.conclusion.title}
              </h3>
              <div className="space-y-4">
                {post.conclusion.paragraphs.map((p, idx) => (
                  <p
                    key={idx}
                    className="text-base sm:text-[17px] leading-relaxed text-slate-700 dark:text-slate-300"
                  >
                    {p}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Social Share Bar */}
          <ShareBar title={post.title} />
        </div>

        {/* In-Article Brand CTA Card */}
        {post.cta && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
            <div className="p-8 sm:p-12 lg:p-14 rounded-3xl bg-gradient-to-br from-[#321367] via-[#1c0f38] to-[#0b1120] border border-white/10 text-white relative overflow-hidden shadow-xl">
              <div className="absolute -top-20 -right-20 w-72 h-72 bg-[#f0449b]/25 blur-[90px] pointer-events-none rounded-full" />
              <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-[#7d36fa]/25 blur-[90px] pointer-events-none rounded-full" />

              <div className="relative z-10 text-center max-w-2xl mx-auto">
                <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold text-slate-200 mb-4 backdrop-blur-sm">
                  <Zap className="w-3.5 h-3.5 text-[#fc9a5d] fill-[#fc9a5d]" />
                  <span>Transform Your Business Today</span>
                </div>

                <h3 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight mb-3 text-white leading-tight">
                  {post.cta.title}
                </h3>

                <p className="text-white/75 text-sm sm:text-base mb-7 leading-relaxed">
                  {post.cta.description}
                </p>

                <Button
                  asChild
                  size="lg"
                  className="rounded-full px-8 h-12 text-sm font-semibold bg-gradient-to-r from-[#fc9a5d] via-[#f0449b] to-[#7d36fa] text-white hover:opacity-95 shadow-lg shadow-pink-500/25 transition-all duration-200 inline-flex items-center justify-center gap-2 cursor-pointer group"
                >
                  <Link href={post.cta.buttonHref}>
                    <span>{post.cta.buttonText}</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        )}
      </article>

      {/* Recommended Articles Section */}
      <section className="py-16 bg-white/70 dark:bg-[#0e1526] border-t border-slate-200/80 dark:border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#7d36fa] dark:text-[#fc9a5d]">
                Continue Reading
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight mt-1">
                More Insights from DhandaGrow
              </h2>
            </div>
            <Link
              href="/#blog"
              className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-[#7d36fa] dark:hover:text-[#fc9a5d] flex items-center gap-1.5 transition-colors group"
            >
              <span>View all insights</span>
              <ArrowRight className="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {blogPosts
              .filter((p) => p.id !== post.id)
              .slice(0, 3)
              .map((relatedPost) => (
                <Link
                  href={`/blog/${relatedPost.slug}`}
                  key={relatedPost.id}
                  className="group block bg-white dark:bg-[#111827] rounded-2xl p-4 shadow-xs border border-slate-200/80 dark:border-white/10 hover:border-purple-400/50 dark:hover:border-purple-500/40 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer"
                >
                  <div className="relative aspect-[16/10] rounded-xl overflow-hidden mb-4">
                    <Image
                      src={relatedPost.image}
                      alt={relatedPost.title}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute top-3 left-3 bg-white/90 dark:bg-[#0b1120]/90 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-semibold text-[#7d36fa] dark:text-purple-300">
                      {relatedPost.category}
                    </div>
                  </div>

                  <div className="px-1">
                    <div className="flex items-center gap-2 mb-2 text-slate-500 dark:text-slate-400 text-xs">
                      <Clock className="w-3.5 h-3.5 text-[#7d36fa] dark:text-purple-400" />
                      <span>{getPostReadTime(relatedPost)}</span>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-600" />
                      <CurrentDateText fallback={relatedPost.date} />
                    </div>

                    <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-2 group-hover:text-[#7d36fa] dark:group-hover:text-[#fc9a5d] transition-colors line-clamp-2 leading-snug">
                      {relatedPost.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-2 mb-3">
                      {relatedPost.excerpt}
                    </p>

                    <div className="flex items-center gap-1 text-xs font-semibold text-[#7d36fa] dark:text-[#f0449b] group-hover:translate-x-1 transition-transform">
                      <span>Read article</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
