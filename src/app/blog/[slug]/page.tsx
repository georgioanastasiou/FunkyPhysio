/* eslint-disable @next/next/no-img-element */
import { Calendar, Clock, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Metadata } from 'next';
import { getBlogPost, getBlogPosts } from '@/lib/queries';
import { urlFor } from '@/lib/sanity';
import Image from 'next/image';
import { PortableText } from '@portabletext/react';
import { notFound } from 'next/navigation';

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug.current }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return { title: 'Post Not Found' };
  return {
    // Plain string — the root layout's title.template ("%s | Funky Physio")
    // appends the suffix once. Appending it here too was the bug: it made
    // every blog post's <title> read "X | Funky Physio | Funky Physio".
    title: post.title,
    description: post.excerpt || post.title,
    keywords: post.seo?.keywords || [],
    alternates: { canonical: `/blog/${slug}` },
  };
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ExerciseDemo = ({ value }: { value: any }) => {
  const fileUrl = value?.video?.asset?.url;
  const isGif = fileUrl?.endsWith('.gif');
  return (
    <div className="my-8 inline-block w-[200px] sm:w-[280px]">
      <div
        style={{ borderRadius: 6, overflow: 'hidden', background: '#f5f0eb' }}
      >
        {fileUrl ? (
          isGif ? (

            <img src={fileUrl} alt={value.exerciseName || 'Exercise'} style={{ width: '100%', display: 'block' }} />
          ) : (
            <video
              src={fileUrl}
              autoPlay
              loop
              muted
              playsInline
              style={{ width: '100%', display: 'block' }}
            />
          )
        ) : (
          // Placeholder when no video uploaded yet
          <div className="w-full" style={{ height: 180, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <span style={{ fontSize: 40 }}>🏃</span>
          </div>
        )}
      </div>
      {(value.exerciseName || value.caption) && (
        <div style={{ paddingTop: 8 }}>
          {value.exerciseName && (
            <p className="font-syne font-semibold text-funky-black text-sm">{value.exerciseName}</p>
          )}
          {value.caption && (
            <p className="font-syne text-gray-400 text-xs mt-0.5">{value.caption}</p>
          )}
        </div>
      )}
    </div>
  );
};

// Photos within the article body (as opposed to ExerciseDemo above, which is
// specifically for an uploaded video/gif). Consecutive image blocks are
// grouped into one row by groupImages() below, so a run of photos sits side
// by side; each keeps its natural aspect ratio (after any Sanity crop) and
// may carry a title above and a caption below. An image with `text` takes a
// full line of its own, with that text beside it (stacked below on phones).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const PostImage = ({ value }: { value: any }) => {
  const ref: string | undefined = value?.asset?._ref;
  const dims = ref?.match(/-(\d+)x(\d+)-\w+$/);
  if (!dims) return null;
  const { top = 0, bottom = 0, left = 0, right = 0 } = value.crop ?? {};
  const ratio = (Number(dims[2]) * (1 - top - bottom)) / (Number(dims[1]) * (1 - left - right));
  return (
    <figure className={value.text
      ? `w-full flex flex-col ${value.textSide === 'left' ? 'sm:flex-row-reverse' : 'sm:flex-row'} sm:items-start gap-4 sm:gap-6`
      : 'w-[200px] sm:w-[280px]'}>
      <div className="w-[200px] sm:w-[280px] shrink-0">
        {value.title && (
          <p className="font-syne font-semibold text-funky-black text-sm mb-2">{value.title}</p>
        )}
        <div className="relative w-full" style={{ borderRadius: 6, overflow: 'hidden', background: '#f5f0eb' }}>
          <Image
            src={urlFor(value).width(560).url()}
            alt={value.alt || ''}
            width={560}
            height={Math.round(560 * ratio)}
            sizes="(min-width: 640px) 280px, 200px"
            className="w-full h-auto block"
          />
        </div>
        {value.caption && (
          <figcaption className="font-syne italic text-gray-500 text-xs mt-2">{value.caption}</figcaption>
        )}
      </div>
      {value.text && (
        <p className="sm:flex-1 font-syne text-[16px] leading-[1.85] break-words" style={{ color: "#4b5563", fontWeight: 450 }}>{value.text}</p>
      )}
    </figure>
  );
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const ImageRow = ({ value }: { value: any }) => (
  <div className="my-8 flex flex-wrap items-start gap-x-6 gap-y-8">
    {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
    {value.images.map((image: any) => <PostImage key={image._key} value={image} />)}
  </div>
);

// Merge each run of consecutive `image` blocks into a single `imageRow`.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const groupImages = (body: any[]) =>
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  body.reduce((out: any[], block) => {
    const last = out[out.length - 1];
    if (block._type !== 'image') out.push(block);
    else if (last?._type === 'imageRow') last.images.push(block);
    else out.push({ _key: block._key, _type: 'imageRow', images: [block] });
    return out;
  }, []);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const portableTextComponents: any = {
  block: {
    h1: ({ children }: { children: React.ReactNode }) => (
      <h1 className="text-2xl md:text-3xl font-semibold font-syne text-funky-black mt-12 mb-5">{children}</h1>
    ),
    h2: ({ children }: { children: React.ReactNode }) => (
      <h2 className="text-xl md:text-2xl font-semibold font-syne text-funky-black mt-10 mb-4">{children}</h2>
    ),
    h3: ({ children }: { children: React.ReactNode }) => (
      <h3 className="text-lg md:text-xl font-semibold font-syne text-funky-black mt-8 mb-3">{children}</h3>
    ),
    h4: ({ children }: { children: React.ReactNode }) => (
      <h4 className="text-base md:text-lg font-semibold font-syne text-gray-800 mt-6 mb-2">{children}</h4>
    ),
    normal: ({ children }: { children: React.ReactNode }) => (
      <p className="font-syne text-[16px] leading-[1.85] mb-6 break-words" style={{ color: "#4b5563", fontWeight: 450, maxWidth: "95ch" }}>{children}</p>
    ),
    small: ({ children }: { children: React.ReactNode }) => (
      <p className="font-syne text-[13px] leading-relaxed text-gray-500 mb-2.5 break-words" style={{ maxWidth: "95ch" }}>{children}</p>
    ),
    blockquote: ({ children }: { children: React.ReactNode }) => (
      <blockquote className="border-l-2 border-funky-black pl-6 my-8 text-gray-500 font-syne text-[16px] italic leading-relaxed">
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: { children: React.ReactNode }) => (
      <ul className="space-y-2 mb-6 pl-6 list-disc marker:text-gray-400">{children}</ul>
    ),
    number: ({ children }: { children: React.ReactNode }) => (
      <ol className="space-y-2 mb-6 pl-6 list-decimal marker:text-gray-400">{children}</ol>
    ),
  },
  listItem: {
    bullet: ({ children }: { children: React.ReactNode }) => (
      <li className="font-syne text-[16px] leading-relaxed" style={{ color: "#4b5563", fontWeight: 450 }}>{children}</li>
    ),
    number: ({ children }: { children: React.ReactNode }) => (
      <li className="font-syne text-[16px] leading-relaxed" style={{ color: "#4b5563", fontWeight: 450 }}>{children}</li>
    ),
  },
  types: {
    exerciseDemo: ExerciseDemo,
    imageRow: ImageRow,
  },
  marks: {
    strong: ({ children }: { children: React.ReactNode }) => (
      <strong className="font-semibold text-[#78428F]">{children}</strong>
    ),
    em: ({ children }: { children: React.ReactNode }) => (
      <em className="italic text-gray-700">{children}</em>
    ),
    link: ({ children, value }: { children: React.ReactNode; value?: { href?: string } }) => (
      <a href={value?.href} target="_blank" rel="noopener noreferrer"
        className="text-funky-black underline underline-offset-4 decoration-gray-400 hover:decoration-funky-black transition-all">
        {children}
      </a>
    ),
  },
};

export default async function BlogPost({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return (
    <div className="min-h-screen bg-white">

      {/* Back link */}
      <div data-nav-theme="light" className="pt-20 pb-4 px-6 lg:px-16 bg-white">
        <Link href="/blog" className="inline-flex items-center gap-2 text-gray-500 hover:text-funky-black font-syne text-sm uppercase tracking-[3px] transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Blog
        </Link>
      </div>

      {/* Hero — full-width image with overlaid title */}
      <section data-nav-theme="default" className="relative w-full flex items-end min-h-[max(40vh,320px)] md:min-h-[max(70vh,500px)] bg-funky-black">
        {post.mainImage?.asset ? (
          <Image
            src={urlFor(post.mainImage.asset).width(1800).height(900).url()}
            alt={post.mainImage.alt || post.title}
            fill
            className="object-cover opacity-60"
            priority
          />
        ) : (
          <div className="absolute inset-0 bg-[#f5f0eb]" />
        )}

        {/* Title block */}
        <div className="relative w-full px-6 lg:px-16 pt-10 pb-14 z-10">
          <div className="max-w-4xl">
            {post.category && (
              <span className="inline-block text-[10px] uppercase tracking-[4px] text-white/70 font-syne mb-4">
                {post.category}
              </span>
            )}
            <h1 className="text-4xl lg:text-6xl font-semibold font-syne text-[#78428F] leading-tight mb-6">
              {post.title}
            </h1>
            <div className="flex items-center gap-6 text-white/60 font-syne text-xs uppercase tracking-[3px]">
              <div className="flex items-center gap-2">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(post.publishedAt).toLocaleDateString('en-US', {
                  year: 'numeric', month: 'long', day: 'numeric'
                })}
              </div>
              {post.readTime && (
                <div className="flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5" />
                  {post.readTime}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Excerpt strip */}
      {post.excerpt && (
        <section data-nav-theme="light" className="bg-[#f5f0eb] px-6 lg:px-16 py-10">
          <div className="max-w-3xl">
            <p className="text-[#78428F] font-syne text-lg leading-relaxed">{post.excerpt}</p>
          </div>
        </section>
      )}

      <div className="w-full h-px bg-gray-200" />

      {/* Article body */}
      <article data-nav-theme="light" className="py-16 px-6 lg:px-16">
        <div className="mx-auto" style={{ maxWidth: "95ch" }}>
          {post.body && <PortableText value={groupImages(post.body)} components={portableTextComponents} />}
        </div>
      </article>

      <div className="w-full h-px bg-gray-200" />

      {/* Author */}
      {post.author && (
        <section data-nav-theme="light" className="py-12 px-6 lg:px-16 bg-white">
          <div className="max-w-3xl mx-auto flex items-center gap-5">
            {post.author.image?.asset && (
              <div className="relative w-14 h-14 rounded-full overflow-hidden shrink-0">
                <Image
                  src={urlFor(post.author.image.asset).width(56).height(56).url()}
                  alt={post.author.name}
                  fill
                  className="object-cover"
                />
              </div>
            )}
            <div>
              <p className="text-[10px] uppercase tracking-[3px] text-gray-400 font-syne mb-1">Written by</p>
              <p className="text-funky-black font-semibold font-syne">{post.author.name}</p>
            </div>
          </div>
        </section>
      )}

      <div className="w-full h-px bg-gray-200" />

      {/* CTA */}
      <section data-nav-theme="light" className="bg-[#f5f0eb] py-24 px-6 lg:px-16">
        <div className="max-w-3xl mx-auto flex flex-col lg:flex-row items-start lg:items-end justify-between gap-10">
          <div>
            <p className="text-xs uppercase tracking-[4px] text-gray-400 font-syne mb-4">Ready to feel better?</p>
            <h2 className="text-4xl font-semibold font-syne text-funky-black leading-tight">
              Book a consultation<br />with George
            </h2>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 shrink-0">
            <a href="https://app.serenna.es/c/funky-physio"
              className="px-8 py-4 bg-funky-black text-white font-syne text-sm uppercase tracking-[3px] hover:bg-gray-800 transition-colors">
              Book now
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
