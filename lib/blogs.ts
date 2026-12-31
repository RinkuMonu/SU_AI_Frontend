import { blogPosts as staticBlogPosts, BlogPost as StaticBlogPost, BlogAuthor, BlogSection, BlogStat } from '@/data/blog';

export interface PublicBlogPost {
    id: string;
    title: string;
    subtitle?: string;
    slug: string;
    excerpt: string;
    content: string;
    date: string;
    readTime: string;
    image: string;
    category: string;
    author: BlogAuthor;
    views?: number;
    tags?: string[];
    stats?: BlogStat[];
    keyTakeaways?: string[];
    sections?: BlogSection[];
    conclusion?: {
        title: string;
        paragraphs: string[];
    };
    cta?: {
        title: string;
        description: string;
        buttonText: string;
        buttonHref: string;
    };
    isDynamic?: boolean;
}

const DEFAULT_BLOG_IMAGE = '/blog/generative-ai-banner.jpg';
const DEFAULT_AUTHOR_AVATAR = '/team/deepak.webp';

export function getServerBackendUrl(): string {
    const raw =
        process.env.INTERNAL_BACKEND_URL ||
        process.env.BACKEND_API_URL ||
        process.env.NEXT_PUBLIC_API_URL ||
        'http://127.0.0.1:8000';
    return raw.replace(/\/docs\/?$/, '').replace(/\/+$/, '');
}

function formatDateLabel(rawDate?: string | null): string {
    if (!rawDate) {
        return new Date().toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric',
        });
    }
    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return String(rawDate);
    return parsed.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    });
}

function estimateReadTime(content: string, explicit?: string): string {
    if (explicit && explicit.trim()) return explicit.trim();
    const words = content.trim().split(/\s+/).filter(Boolean).length;
    const mins = Math.max(1, Math.ceil(words / 200));
    return `${mins} min read`;
}

export function normalizeStaticBlog(post: StaticBlogPost): PublicBlogPost {
    return {
        id: String(post.id),
        title: post.title,
        subtitle: post.subtitle,
        slug: post.slug,
        excerpt: post.excerpt,
        content: post.content,
        date: post.date,
        readTime: post.readTime,
        image: post.image || DEFAULT_BLOG_IMAGE,
        category: post.category || 'Business Growth',
        author: post.author,
        stats: post.stats,
        keyTakeaways: post.keyTakeaways,
        sections: post.sections,
        conclusion: post.conclusion,
        cta: post.cta,
        isDynamic: false,
    };
}

export function normalizeBackendBlog(raw: any): PublicBlogPost {
    const id = String(raw.id || raw._id || raw.slug || '');
    const content = String(raw.content || '');
    const authorName =
        typeof raw.author === 'string'
            ? raw.author
            : raw.author?.name || 'DhandaGrow Editorial';
    const authorRole =
        typeof raw.author === 'object' && raw.author?.role
            ? raw.author.role
            : raw.author_role || 'Growth Specialist';
    const rawCover = raw.cover_image || raw.coverImage || '';

    return {
        id,
        title: String(raw.title || 'Untitled Article'),
        subtitle: raw.subtitle || raw.excerpt || undefined,
        slug: String(raw.slug || id),
        excerpt: String(raw.excerpt || ''),
        content,
        date: formatDateLabel(raw.published_at || raw.publishedAt || raw.created_at),
        readTime: estimateReadTime(content, raw.read_time || raw.readTime),
        image: rawCover && String(rawCover).trim() ? String(rawCover).trim() : DEFAULT_BLOG_IMAGE,
        category: String(raw.category || 'Business Growth'),
        author: {
            name: authorName,
            role: authorRole,
            avatar:
                (typeof raw.author === 'object' && raw.author?.avatar) ||
                DEFAULT_AUTHOR_AVATAR,
        },
        views: typeof raw.views === 'number' ? raw.views : 0,
        tags: Array.isArray(raw.tags) ? raw.tags : [],
        isDynamic: true,
    };
}

export function getFallbackStaticBlogs(): PublicBlogPost[] {
    return staticBlogPosts.map(normalizeStaticBlog);
}

export async function fetchPublishedBlogsServer(): Promise<PublicBlogPost[]> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(`${getServerBackendUrl()}/api/v1/blogs?limit=50`, {
            cache: 'no-store',
            signal: controller.signal,
        });
        clearTimeout(timeout);

        if (res.ok) {
            const data = await res.json();
            if (Array.isArray(data) && data.length > 0) {
                return data.map(normalizeBackendBlog);
            }
        }
    } catch {
        // Fallback to static posts when backend is unreachable
    }
    return getFallbackStaticBlogs();
}

export async function fetchPublishedBlogsClient(): Promise<PublicBlogPost[] | null> {
    try {
        const res = await fetch('/api/v1/blogs?limit=50', {
            cache: 'no-store',
        });
        if (!res.ok) return null;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
            return data.map(normalizeBackendBlog);
        }
        return null;
    } catch {
        return null;
    }
}

export async function fetchBlogBySlugServer(slug: string): Promise<PublicBlogPost | null> {
    try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000);
        const res = await fetch(
            `${getServerBackendUrl()}/api/v1/blogs/${encodeURIComponent(slug)}`,
            {
                cache: 'no-store',
                signal: controller.signal,
            }
        );
        clearTimeout(timeout);

        if (res.ok) {
            const data = await res.json();
            if (data && (data.id || data.slug || data.title)) {
                return normalizeBackendBlog(data);
            }
        }
    } catch {
        // Fallback to static post if backend is unreachable or slug is static-only
    }

    const staticMatch = staticBlogPosts.find((p) => p.slug === slug);
    return staticMatch ? normalizeStaticBlog(staticMatch) : null;
}

