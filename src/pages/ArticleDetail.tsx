import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useLanguage } from '@/contexts/LanguageContext';
import { getArticleById, getSimilarArticles, incrementArticleViews, Article } from '@/services/articleService';
import ArticleCard from '@/components/ArticleCard';
import ShareButtons from '@/components/ShareButtons';
import Layout from '@/components/Layout';
import BackButton from '@/components/BackButton';
import AdvancedSearchBar from '@/components/AdvancedSearchBar';
import { Calendar, Eye, User, Stethoscope, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import { ar, enUS } from 'date-fns/locale';
import { getPlatformSettings } from '@/services/firebaseService';

const ArticleDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { t, language } = useLanguage();
  const [article, setArticle] = useState<Article | null>(null);
  const [similarArticles, setSimilarArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentHeroIndex, setCurrentHeroIndex] = useState(0);
  const [heroImages, setHeroImages] = useState<(string | { url: string; link: string })[]>([
    'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=1920&q=80',
    'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=1920&q=80',
  ]);

  useEffect(() => {
    if (id) {
      fetchArticle();
      fetchHeroImages();
    }
  }, [id]);

  useEffect(() => {
    if (heroImages.length > 1) {
      const timer = setInterval(() => {
        setCurrentHeroIndex((prev) => (prev + 1) % heroImages.length);
      }, 5000);
      return () => clearInterval(timer);
    }
  }, [heroImages]);

  const fetchHeroImages = async () => {
    try {
      const settings = await getPlatformSettings();
      if (settings?.heroImages && settings.heroImages.length > 0) {
        setHeroImages(settings.heroImages);
      }
    } catch (error) {
      console.error('Error fetching hero images:', error);
    }
  };

  const fetchArticle = async () => {
    try {
      setLoading(true);
      const articleData = await getArticleById(id!);
      
      if (articleData) {
        setArticle(articleData);
        
        // Increment views
        await incrementArticleViews(id!);
        
        // Fetch similar articles
        const similar = await getSimilarArticles(
          id!,
          articleData.specializationKey,
          3
        );
        setSimilarArticles(similar);
      }
    } catch (error) {
      console.error('Error fetching article:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">{t('articles.loading')}</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!article) {
    return (
      <Layout>
        <div className="container mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-foreground mb-4">{t('articles.noArticles')}</h2>
          <Link to="/articles" className="text-primary hover:underline">
            {t('articles.backToArticles')}
          </Link>
        </div>
      </Layout>
    );
  }

  const title = language === 'ar' ? article.titleAr : article.titleEn;
  const content = language === 'ar' ? article.contentAr : article.contentEn;
  const excerpt = language === 'ar' ? article.excerptAr : article.excerptEn;
  const specializationName = language === 'ar' ? article.specializationNameAr : article.specializationNameEn;
  const doctorName = language === 'ar' ? (article.doctorNameAr || article.doctorName) : (article.doctorName || article.doctorNameAr);
  
  const publishedDate = article.publishedAt?.toDate ? article.publishedAt.toDate() : new Date();
  const formattedDate = format(publishedDate, 'dd MMMM yyyy', { 
    locale: language === 'ar' ? ar : enUS 
  });

  const currentUrl = window.location.href;

  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50/20 to-purple-50/20">
        {/* Hero Images Carousel Section */}
        <section className="relative h-[400px] md:h-[500px] overflow-hidden">
          {/* Background Images Slider */}
          <div className="absolute inset-0 z-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentHeroIndex}
                initial={{ opacity: 0, scale: 1.1 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="absolute inset-0 w-full h-full"
              >
                {(() => {
                  const hero = heroImages[currentHeroIndex];
                  const url = typeof hero === 'string' ? hero : hero.url;
                  const targetLink = typeof hero === 'string' ? null : hero.link;

                  const content = (
                    <div
                      className="w-full h-full bg-cover bg-center"
                      style={{
                        backgroundImage: `url(${url})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center center'
                      }}
                    >
                      {/* Enhanced gradient overlay */}
                      <div className="absolute inset-0 bg-gradient-to-b from-white/95 via-white/75 to-white/90 md:bg-gradient-to-r md:from-white/95 md:via-white/80 md:to-transparent rtl:md:bg-gradient-to-l" />
                      
                      {/* Decorative circles */}
                      <div className="absolute top-20 right-20 w-64 h-64 bg-blue-400/10 rounded-full blur-3xl"></div>
                      <div className="absolute bottom-20 left-20 w-96 h-96 bg-purple-400/10 rounded-full blur-3xl"></div>
                    </div>
                  );

                  if (targetLink) {
                    return targetLink.startsWith('http') ? (
                      <a href={targetLink} target="_blank" rel="noopener noreferrer" className="block w-full h-full cursor-pointer">
                        {content}
                      </a>
                    ) : (
                      <Link to={targetLink} className="block w-full h-full cursor-pointer">
                        {content}
                      </Link>
                    );
                  }

                  return content;
                })()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Back Button */}
          <div className="absolute top-8 left-4 z-20">
            <BackButton variant="light" />
          </div>

          {/* Search Bar Section */}
          <div className="container mx-auto px-4 relative z-10 h-full flex items-center">
            <div className="w-full max-w-3xl mx-auto md:mx-0">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-6"
              >
                {/* Title */}
                <h1 className="text-3xl sm:text-4xl md:text-5xl font-black bg-gradient-to-r from-slate-900 via-blue-900 to-purple-900 bg-clip-text text-transparent leading-tight tracking-tight text-center md:text-start">
                  {t('articles.title')}
                </h1>

                {/* Advanced Search Bar */}
                <div className="relative">
                  <div className="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-3xl blur opacity-20"></div>
                  <div className="relative">
                    <AdvancedSearchBar />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Slider Indicators */}
          {heroImages.length > 1 && (
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-2">
              {heroImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentHeroIndex(index)}
                  className={`h-2 rounded-full transition-all ${
                    index === currentHeroIndex 
                      ? 'w-8 bg-blue-600' 
                      : 'w-2 bg-slate-300 hover:bg-slate-400'
                  }`}
                />
              ))}
            </div>
          )}
        </section>

        {/* Content Section */}
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="max-w-4xl mx-auto">
            {/* Article Title */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="mb-8"
            >
              {/* Specialization Badge */}
              {specializationName && (
                <div className="mb-4">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-full text-sm font-bold border-2 border-blue-100">
                    <span className="w-2 h-2 rounded-full bg-blue-600 animate-pulse" />
                    {specializationName}
                  </span>
                </div>
              )}

              <h2 className="text-3xl md:text-5xl font-black text-slate-900 mb-6 leading-tight">
                {title}
              </h2>
            </motion.div>

            {/* Article Image */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="mb-8 rounded-3xl overflow-hidden shadow-2xl border-2 border-slate-100"
            >
              <img
                src={article.coverImage}
                alt={title}
                className="w-full h-[300px] md:h-[500px] object-cover"
              />
            </motion.div>

            {/* Share Buttons & Author Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="mb-8 p-6 md:p-8 bg-white rounded-3xl shadow-xl border-2 border-slate-100"
            >
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
                {/* Author & Meta Info */}
                <div className="flex flex-wrap items-center gap-4">
                  {doctorName && (
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <User size={16} className="text-white" />
                      </div>
                      <span className="font-bold text-slate-700 text-sm">{doctorName}</span>
                    </div>
                  )}
                  {article.doctorSpecialization && (
                    <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                      <Stethoscope size={18} className="text-blue-600" />
                      <span className="text-slate-600 text-sm font-medium">{article.doctorSpecialization}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                    <Calendar size={18} className="text-blue-600" />
                    <span className="text-slate-600 text-sm font-medium">{formattedDate}</span>
                  </div>
                  <div className="flex items-center gap-2.5 px-4 py-2 bg-slate-50 rounded-xl border border-slate-200">
                    <Eye size={18} className="text-blue-600" />
                    <span className="text-slate-600 text-sm font-medium">{article.views || 0} {t('articles.views')}</span>
                  </div>
                </div>

                {/* Share Buttons */}
                <div className="flex-shrink-0">
                  <ShareButtons
                    url={currentUrl}
                    title={title}
                    description={excerpt}
                  />
                </div>
              </div>
            </motion.div>

            {/* Article Content */}
            <motion.article
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="prose prose-lg max-w-none bg-white rounded-3xl shadow-2xl border-2 border-slate-100 p-8 md:p-12 mb-8"
            >
              <div 
                className="article-content"
                dangerouslySetInnerHTML={{ __html: content }}
              />
            </motion.article>

            {/* Tags Section */}
            {specializationName && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="mb-8 p-6 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 rounded-2xl border-2 border-blue-200/50 backdrop-blur-sm"
              >
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="text-sm font-bold text-slate-600">{language === 'ar' ? 'التصنيف:' : 'Category:'}</span>
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-xl shadow-md border border-slate-200 text-sm font-bold text-blue-600">
                    <span className="w-2 h-2 rounded-full bg-blue-600" />
                    {specializationName}
                  </span>
                </div>
              </motion.div>
            )}

            {/* Similar Articles with Modern Design */}
            {similarArticles.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="mt-16"
              >
                <div className="flex items-center gap-3 mb-8">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                    <ArrowRight size={24} className={`text-white ${language === 'ar' ? 'rotate-180' : ''}`} />
                  </div>
                  <h2 className="text-3xl font-black text-slate-900">
                    {t('articles.similarArticles')}
                  </h2>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {similarArticles.map((similarArticle, index) => (
                    <motion.div
                      key={similarArticle.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                    >
                      <ArticleCard article={similarArticle} />
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced Custom Styles */}
      <style>{`
        .article-content {
          color: #334155;
          line-height: 1.9;
        }
        .article-content h1,
        .article-content h2,
        .article-content h3 {
          color: #0f172a;
          font-weight: 800;
          margin-top: 2.5rem;
          margin-bottom: 1.25rem;
          letter-spacing: -0.02em;
        }
        .article-content h1 { 
          font-size: 2.25rem;
          background: linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }
        .article-content h2 { 
          font-size: 1.75rem;
          color: #1e293b;
        }
        .article-content h3 { 
          font-size: 1.375rem;
          color: #334155;
        }
        .article-content p {
          margin-bottom: 1.75rem;
          font-size: 1.0625rem;
        }
        .article-content ul,
        .article-content ol {
          margin-bottom: 1.75rem;
          padding-${language === 'ar' ? 'right' : 'left'}: 2rem;
        }
        .article-content li {
          margin-bottom: 0.75rem;
          padding-${language === 'ar' ? 'right' : 'left'}: 0.5rem;
        }
        .article-content li::marker {
          color: #3b82f6;
          font-weight: bold;
        }
        .article-content img {
          border-radius: 1.5rem;
          margin: 2.5rem 0;
          box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1);
          border: 3px solid #f1f5f9;
        }
        .article-content a {
          color: #3b82f6;
          text-decoration: none;
          font-weight: 600;
          border-bottom: 2px solid #93c5fd;
          transition: all 0.2s;
        }
        .article-content a:hover {
          color: #2563eb;
          border-bottom-color: #3b82f6;
        }
        .article-content strong {
          font-weight: 700;
          color: #1e293b;
        }
        .article-content em {
          font-style: italic;
          color: #475569;
        }
        .article-content blockquote {
          border-${language === 'ar' ? 'right' : 'left'}: 4px solid #3b82f6;
          padding-${language === 'ar' ? 'right' : 'left'}: 2rem;
          margin: 2.5rem 0;
          background: linear-gradient(to ${language === 'ar' ? 'left' : 'right'}, #eff6ff, #f8fafc);
          border-radius: 1rem;
          padding-top: 1.5rem;
          padding-bottom: 1.5rem;
          font-style: italic;
          position: relative;
        }
        .article-content blockquote::before {
          content: '"';
          position: absolute;
          top: -10px;
          ${language === 'ar' ? 'right' : 'left'}: 10px;
          font-size: 4rem;
          color: #3b82f6;
          opacity: 0.2;
          font-family: Georgia, serif;
        }
        .article-content hr {
          margin: 3rem 0;
          border: none;
          height: 3px;
          background: linear-gradient(to right, transparent, #3b82f6, transparent);
        }
        .article-content code {
          background: #f1f5f9;
          padding: 0.25rem 0.5rem;
          border-radius: 0.375rem;
          font-size: 0.9em;
          color: #e11d48;
          font-weight: 600;
        }
        .article-content pre {
          background: #1e293b;
          padding: 1.5rem;
          border-radius: 1rem;
          overflow-x: auto;
          margin: 2rem 0;
        }
        .article-content pre code {
          background: transparent;
          color: #f1f5f9;
          padding: 0;
        }
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 3s linear infinite;
        }
      `}</style>
    </Layout>
  );
};

export default ArticleDetail;
