import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { api } from "../services/api";
import { SectionHeading } from "../components/common/UI";
import { formatDate } from "../utils/format";

export function BlogListPage() {
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["blogs"],
    queryFn: () => api.getBlogs(),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
      <SectionHeading
        eyebrow="Travel Journal"
        title="Guides, dispatches & inspiration"
        subtitle="Field notes from our curators across the Himalayas, Cyclades, Japan, and Kerala."
      />
      {isLoading ? (
        <p className="mt-10 text-slate-600">Loading articles...</p>
      ) : (
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-8">
          {posts.map((post) => (
            <Link
              key={post._id}
              to={`/blog/${post.slug}`}
              className="group rounded-3xl border border-slate-200 overflow-hidden bg-white hover:shadow-lg transition-all"
            >
              <div className="h-64 overflow-hidden bg-slate-100">
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-6">
                <div className="flex items-center gap-2 text-xs text-slate-600 mb-2">
                  <span className="font-semibold text-[#30cf77]">{post.category}</span>
                  <span>• {post.readTime}</span>
                  <span>• {formatDate(post.createdAt)}</span>
                </div>
                <h2 className="font-serif text-2xl font-semibold text-slate-900 group-hover:text-[#30cf77]">
                  {post.title}
                </h2>
                <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                  {post.excerpt}
                </p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => api.getBlog(slug!),
    enabled: Boolean(slug),
  });

  if (isLoading) return <div className="max-w-3xl mx-auto px-4 py-16">Loading...</div>;
  if (!post) return <div className="max-w-3xl mx-auto px-4 py-16">Article not found.</div>;

  return (
    <article className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
      <Link
        to="/blog"
        className="inline-flex items-center gap-1.5 text-sm text-slate-600 hover:text-[#30cf77] mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Journal
      </Link>
      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#30cf77]">
        {post.category} • {post.readTime}
      </p>
      <h1 className="mt-2 font-serif text-4xl sm:text-5xl font-semibold text-slate-900 leading-tight">
        {post.title}
      </h1>
      <p className="mt-3 text-sm text-slate-600">
        By {post.author} • {formatDate(post.createdAt)}
      </p>
      <div className="mt-8 rounded-3xl overflow-hidden aspect-[16/10] bg-slate-100">
        <img src={post.coverImage} alt={post.title} className="w-full h-full object-cover" />
      </div>
      <div className="mt-8 space-y-5 text-slate-700 leading-relaxed text-base">
        {post.content.split("\n\n").map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>
    </article>
  );
}
