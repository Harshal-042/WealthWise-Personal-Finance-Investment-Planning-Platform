import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { api } from '../services/api';
import { extractApiError, formatShortDate } from '../utils/formatters';
import {
  DisclaimerBar,
  EmptyState,
  InlineAlert,
  LoadingBlock,
  PageHeader,
  Surface,
} from '../components/ui';

interface ArticleSummary {
  _id: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  readTimeMinutes: number;
  authorName: string;
  createdAt: string;
}

interface ArticleFull extends ArticleSummary {
  content: string;
}

export function LearningPage({
  embedded = false,
  basePath = '/learn',
}: {
  embedded?: boolean;
  basePath?: string;
}) {
  const [categories, setCategories] = useState<string[]>([]);
  const [articles, setArticles] = useState<ArticleSummary[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get('/learning', {
        params: {
          ...(selectedCategory !== 'All' ? { category: selectedCategory } : {}),
          ...(searchQuery.trim() ? { search: searchQuery.trim() } : {}),
        },
      })
      .then((res) => {
        if (!active) return;
        setCategories(res.data?.categories || []);
        setArticles(res.data?.articles || []);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Unable to load learning guides.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedCategory, searchQuery]);

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6'}>
      <PageHeader
        title="Financial Learning Center"
        description="Structured educational guides explaining asset classes, compounding, emergency reserves, and risk capacity."
      />

      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="relative w-full md:max-w-xs">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search topics or guides..."
            aria-label="Search learning articles"
            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-teal-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...categories].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#0F2942] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <InlineAlert type="error" message={error} />}

      {loading ? (
        <LoadingBlock rows={3} />
      ) : articles.length === 0 ? (
        <EmptyState
          title="No guides match your filter"
          description="Try clearing the search query or selecting All categories."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article._id}
              to={`${basePath}/${article.slug}`}
              className="bg-white border border-slate-200 rounded-lg p-6 hover:border-slate-300 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span>{article.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readTimeMinutes} min read</span>
                </div>
                <h2 className="mt-2 font-display text-lg font-semibold text-slate-900 leading-snug">
                  {article.title}
                </h2>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{article.summary}</p>
              </div>
              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500">{article.authorName}</span>
                <span className="font-medium text-teal-800">Read guide →</span>
              </div>
            </Link>
          ))}
        </div>
      )}

      <DisclaimerBar />
    </div>
  );
}

export function ArticleDetailPage({
  embedded = false,
  backPath = '/learn',
}: {
  embedded?: boolean;
  backPath?: string;
}) {
  const { slug } = useParams();
  const [article, setArticle] = useState<ArticleFull | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .get(`/learning/${slug}`)
      .then((res) => {
        if (active) setArticle(res.data?.article || null);
      })
      .catch((err) => {
        if (active) setError(extractApiError(err, 'Article could not be loaded.'));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  return (
    <div className={embedded ? 'space-y-6' : 'max-w-3xl mx-auto px-4 sm:px-6 py-10 space-y-6'}>
      <Link to={backPath} className="inline-block text-sm font-medium text-teal-800 hover:underline">
        ← Back to Learning Center
      </Link>

      {loading ? (
        <LoadingBlock rows={4} />
      ) : error || !article ? (
        <InlineAlert type="error" message={error || 'Article not found.'} />
      ) : (
        <Surface className="p-6 sm:p-10">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span>{article.category}</span>
            <span aria-hidden="true">·</span>
            <span>{article.readTimeMinutes} min read</span>
            <span aria-hidden="true">·</span>
            <span>{formatShortDate(article.createdAt)}</span>
          </div>

          <h1 className="mt-3 font-display text-2xl sm:text-3xl font-bold text-[#0F2942] leading-tight">
            {article.title}
          </h1>
          <p className="mt-3 text-base text-slate-600 leading-relaxed pb-6 border-b border-slate-200">
            {article.summary}
          </p>

          <div className="mt-6 space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-line">
            {article.content}
          </div>
        </Surface>
      )}

      <DisclaimerBar />
    </div>
  );
}
