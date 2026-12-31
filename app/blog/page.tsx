import React from 'react';
import type { Metadata } from 'next';
import { Navbar } from '@/components/Navbar';
import { Blog } from '@/components/Blog';
import { Footer } from '@/components/Footer';
import { fetchPublishedBlogsServer } from '@/lib/blogs';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Blog & Articles | DhandaGrow AI',
  description:
    'Latest insights, guides, and news on how modern Indian brands use AI to scale marketing and content creation.',
};

export default async function BlogPage() {
  const initialPosts = await fetchPublishedBlogsServer();

  return (
    <main className="min-h-screen bg-[#f8f9fc] dark:bg-[#0b1120] selection:bg-primary/30 selection:text-white pt-20 sm:pt-24 lg:pt-28">
      <Navbar />
      <Blog initialPosts={initialPosts} />
      <Footer />
    </main>
  );
}
