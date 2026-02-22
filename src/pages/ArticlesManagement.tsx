import { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { 
  getAllArticlesAdmin, 
  createArticle, 
  updateArticle, 
  deleteArticle, 
  Article 
} from '@/services/articleService';
import { getSpecializations, getAllDoctors } from '@/services/firebaseService';
import RichTextEditor from '@/components/RichTextEditor';
import SimpleImageUploader from '@/components/SimpleImageUploader';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Star, 
  FileText,
  X,
  Save,
  Loader2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';

const ArticlesManagement = () => {
  const { t, language } = useLanguage();
  const [articles, setArticles] = useState<Article[]>([]);
  const [specializations, setSpecializations] = useState<any[]>([]);
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);
  const [saving, setSaving] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    titleAr: '',
    titleEn: '',
    excerptAr: '',
    excerptEn: '',
    contentAr: '',
    contentEn: '',
    coverImage: '',
    specializationKey: '',
    doctorId: '',
    isFeatured: false,
    status: 'draft' as 'draft' | 'published'
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [articlesData, specializationsData, doctorsData] = await Promise.all([
        getAllArticlesAdmin(),
        getSpecializations(),
        getAllDoctors()
      ]);
      
      setArticles(articlesData);
      setSpecializations(specializationsData);
      setDoctors(doctorsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (article?: Article) => {
    if (article) {
      setEditingArticle(article);
      setFormData({
        titleAr: article.titleAr,
        titleEn: article.titleEn,
        excerptAr: article.excerptAr,
        excerptEn: article.excerptEn,
        contentAr: article.contentAr,
        contentEn: article.contentEn,
        coverImage: article.coverImage,
        specializationKey: article.specializationKey,
        doctorId: article.doctorId || '',
        isFeatured: article.isFeatured,
        status: article.status
      });
    } else {
      setEditingArticle(null);
      setFormData({
        titleAr: '',
        titleEn: '',
        excerptAr: '',
        excerptEn: '',
        contentAr: '',
        contentEn: '',
        coverImage: '',
        specializationKey: '',
        doctorId: '',
        isFeatured: false,
        status: 'draft'
      });
    }
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingArticle(null);
  };

  const handleSave = async () => {
    try {
      // Validation
      if (!formData.titleAr || !formData.titleEn || !formData.contentAr || !formData.contentEn || 
          !formData.excerptAr || !formData.excerptEn || !formData.coverImage || 
          !formData.specializationKey) {
        alert(t('articles.fillRequired'));
        return;
      }

      setSaving(true);

      // Get specialization info
      const specialization = specializations.find(s => s.key === formData.specializationKey);
      const doctor = formData.doctorId ? doctors.find(d => d.id === formData.doctorId) : null;

      // Build article data - only include non-empty values
      const articleData: any = {
        titleAr: formData.titleAr.trim(),
        titleEn: formData.titleEn.trim(),
        excerptAr: formData.excerptAr.trim(),
        excerptEn: formData.excerptEn.trim(),
        contentAr: formData.contentAr,
        contentEn: formData.contentEn,
        coverImage: formData.coverImage,
        specializationKey: formData.specializationKey,
        isFeatured: Boolean(formData.isFeatured),
        status: formData.status
      };

      // Add specialization info if available
      if (specialization) {
        articleData.specializationNameAr = specialization.nameAr || '';
        articleData.specializationNameEn = specialization.nameEn || '';
        articleData.specializationIcon = specialization.icon || '';
      }

      // Add doctor info only if doctor is selected
      if (doctor && formData.doctorId) {
        articleData.doctorId = formData.doctorId;
        articleData.doctorName = doctor.displayName || '';
        articleData.doctorNameAr = doctor.nameAr || doctor.displayName || '';
        articleData.doctorSpecialization = doctor.specialization || '';
      }

      console.log('💾 Saving article data:', articleData);

      if (editingArticle) {
        await updateArticle(editingArticle.id!, articleData);
        alert(t('articles.articleUpdated'));
      } else {
        await createArticle(articleData);
        alert(t('articles.articleCreated'));
      }

      await fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error saving article:', error);
      alert(t('errors.errorSavingArticle'));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (articleId: string) => {
    if (window.confirm(t('articles.confirmDelete'))) {
      try {
        await deleteArticle(articleId);
        alert(t('articles.articleDeleted'));
        await fetchData();
      } catch (error) {
        console.error('Error deleting article:', error);
        alert('Error deleting article');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">{t('articles.loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Enhanced Header with Modern Gradient */}
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-pink-600 rounded-3xl p-6 md:p-10 shadow-2xl"
      >
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-40 h-40 md:w-80 md:h-80 bg-white rounded-full blur-3xl animate-pulse"></div>
          <div className="absolute bottom-0 left-0 w-56 h-56 md:w-96 md:h-96 bg-white rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-4 mb-3">
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-white/20 backdrop-blur-xl flex items-center justify-center flex-shrink-0 shadow-xl">
                <FileText className="text-white w-7 h-7 md:w-9 md:h-9" />
              </div>
              <div className="flex-1 min-w-0">
                <h2 className="text-2xl md:text-4xl font-black text-white mb-1">
                  {t('articles.manage')}
                </h2>
                <p className="text-white/90 text-sm md:text-base font-semibold">
                  {articles.length} {language === 'ar' ? 'مقال' : 'articles'}
                </p>
              </div>
            </div>
          </div>
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 md:gap-3 px-5 md:px-8 py-3 md:py-4 rounded-2xl bg-white text-purple-600 text-sm md:text-base font-black hover:shadow-2xl hover:scale-105 active:scale-95 transition-all flex-shrink-0 shadow-xl"
          >
            <Plus size={20} className="md:w-6 md:h-6" />
            <span>{t('articles.addArticle')}</span>
          </button>
        </div>
      </motion.div>

      {/* Articles Grid with Enhanced Cards */}
      {articles.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {articles.map((article, index) => (
            <motion.div
              key={article.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="group bg-white rounded-2xl shadow-lg border-2 border-slate-100 overflow-hidden hover:shadow-2xl hover:border-purple-300 hover:-translate-y-2 transition-all duration-300"
            >
              {/* Cover Image */}
              <div className="relative h-44 md:h-52 overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">
                <img
                  src={article.coverImage}
                  alt={language === 'ar' ? article.titleAr : article.titleEn}
                  className="w-full h-full object-cover group-hover:scale-110 group-hover:rotate-1 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
                <div className="absolute top-3 start-3 flex gap-2">
                  {article.isFeatured && (
                    <span className="px-3 py-1.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-lg animate-pulse">
                      <Star size={14} fill="currentColor" />
                      <span>{t('articles.featured')}</span>
                    </span>
                  )}
                  <span className={`px-3 py-1.5 rounded-xl text-xs font-bold shadow-lg ${
                    article.status === 'published' 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' 
                      : 'bg-gradient-to-r from-slate-500 to-slate-600 text-white'
                  }`}>
                    {t(`articles.${article.status}`)}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5">
                <h3 className="text-base md:text-lg font-black text-slate-900 mb-2 line-clamp-2 group-hover:text-purple-600 transition-colors leading-tight">
                  {language === 'ar' ? article.titleAr : article.titleEn}
                </h3>
                <p className="text-sm text-slate-600 mb-4 line-clamp-2 leading-relaxed">
                  {language === 'ar' ? article.excerptAr : article.excerptEn}
                </p>

                {/* Meta */}
                <div className="flex items-center gap-2 md:gap-3 text-xs text-slate-500 mb-3 md:mb-4 pb-3 md:pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-1 px-2 py-1 bg-slate-50 rounded-md">
                    <Eye size={12} className="md:w-3.5 md:h-3.5" />
                    <span className="font-medium">{article.views || 0}</span>
                  </div>
                  {article.publishedAt && (
                    <span className="text-xs">{format(article.publishedAt.toDate(), 'dd/MM/yyyy')}</span>
                  )}
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleOpenModal(article)}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-blue-50 to-purple-50 text-blue-600 rounded-lg md:rounded-xl text-xs md:text-sm font-bold hover:from-blue-100 hover:to-purple-100 hover:shadow-md transition-all"
                  >
                    <Edit size={14} className="md:w-4 md:h-4" />
                    <span className="hidden sm:inline">{t('common.edit')}</span>
                  </button>
                  <button
                    onClick={() => handleDelete(article.id!)}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 bg-gradient-to-r from-red-50 to-pink-50 text-red-600 rounded-lg md:rounded-xl text-xs md:text-sm font-bold hover:from-red-100 hover:to-pink-100 hover:shadow-md transition-all"
                  >
                    <Trash2 size={14} className="md:w-4 md:h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 md:py-20 bg-gradient-to-br from-purple-50 via-white to-fuchsia-50 rounded-2xl md:rounded-3xl border-2 border-dashed border-purple-200">
          <div className="relative inline-block mb-4 md:mb-6">
            <div className="absolute inset-0 bg-purple-200 rounded-full blur-2xl opacity-30 animate-pulse"></div>
            <FileText size={48} className="md:w-16 md:h-16 relative text-purple-300" />
          </div>
          <h3 className="text-lg md:text-2xl font-black text-slate-900 mb-2">{t('articles.noArticles')}</h3>
          <p className="text-sm md:text-base text-slate-600 mb-6 md:mb-8 max-w-md mx-auto px-4">{t('articles.noArticlesDesc')}</p>
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center gap-2 px-5 md:px-8 py-2.5 md:py-4 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white rounded-xl md:rounded-2xl text-sm md:text-base font-bold hover:shadow-2xl hover:scale-105 active:scale-95 transition-all"
          >
            <Plus size={18} className="md:w-5 md:h-5" />
            {t('articles.addArticle')}
          </button>
        </div>
      )}

      {/* Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={handleCloseModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl md:rounded-2xl shadow-2xl max-w-6xl w-full max-h-[90vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="sticky top-0 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 px-4 md:px-8 py-4 md:py-6 flex items-center justify-between z-10 shadow-lg">
                <h2 className="text-lg md:text-2xl font-black text-white">
                  {editingArticle ? t('articles.editArticle') : t('articles.addArticle')}
                </h2>
                <button
                  onClick={handleCloseModal}
                  className="p-1.5 md:p-2 hover:bg-white/20 rounded-lg transition-colors text-white"
                >
                  <X size={20} className="md:w-6 md:h-6" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-4 md:p-8 space-y-4 md:space-y-6">
                {/* Cover Image */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.coverImage')} *
                  </label>
                  <SimpleImageUploader
                    currentImageUrl={formData.coverImage}
                    onImageUploaded={(url) => setFormData({ ...formData, coverImage: url })}
                  />
                </div>

                {/* Title Arabic */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.titleAr')} *
                  </label>
                  <input
                    type="text"
                    value={formData.titleAr}
                    onChange={(e) => setFormData({ ...formData, titleAr: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none text-sm md:text-base"
                    placeholder="عنوان المقال بالعربي"
                    dir="rtl"
                  />
                </div>

                {/* Title English */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.titleEn')} *
                  </label>
                  <input
                    type="text"
                    value={formData.titleEn}
                    onChange={(e) => setFormData({ ...formData, titleEn: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none text-sm md:text-base"
                    placeholder="Article title in English"
                  />
                </div>

                {/* Excerpt Arabic */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.excerptAr')} *
                  </label>
                  <textarea
                    value={formData.excerptAr}
                    onChange={(e) => setFormData({ ...formData, excerptAr: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none resize-none text-sm md:text-base"
                    rows={3}
                    placeholder="وصف مختصر بالعربي"
                    dir="rtl"
                  />
                </div>

                {/* Excerpt English */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.excerptEn')} *
                  </label>
                  <textarea
                    value={formData.excerptEn}
                    onChange={(e) => setFormData({ ...formData, excerptEn: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none resize-none text-sm md:text-base"
                    rows={3}
                    placeholder="Short description in English"
                  />
                </div>

                {/* Content Arabic */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.contentAr')} *
                  </label>
                  <RichTextEditor
                    value={formData.contentAr}
                    onChange={(value) => {
                      if (value !== formData.contentAr) {
                        setFormData(prev => ({ ...prev, contentAr: value }));
                      }
                    }}
                    placeholder="محتوى المقال بالعربي..."
                  />
                </div>

                {/* Content English */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.contentEn')} *
                  </label>
                  <RichTextEditor
                    value={formData.contentEn}
                    onChange={(value) => {
                      if (value !== formData.contentEn) {
                        setFormData(prev => ({ ...prev, contentEn: value }));
                      }
                    }}
                    placeholder="Article content in English..."
                  />
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.selectSpecialization')} *
                  </label>
                  <select
                    value={formData.specializationKey}
                    onChange={(e) => setFormData({ ...formData, specializationKey: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none text-sm md:text-base"
                  >
                    <option value="">{t('articles.selectSpecialization')}</option>
                    {specializations.map(spec => (
                      <option key={spec.id} value={spec.key}>
                        {language === 'ar' ? spec.nameAr : spec.nameEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Doctor */}
                <div>
                  <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                    {t('articles.selectDoctor')}
                  </label>
                  <select
                    value={formData.doctorId}
                    onChange={(e) => setFormData({ ...formData, doctorId: e.target.value })}
                    className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none text-sm md:text-base"
                  >
                    <option value="">{t('articles.noDoctor')}</option>
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        {language === 'ar' ? doc.nameAr || doc.displayName : doc.displayName}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Featured & Status */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="flex items-center gap-3 p-3 md:p-4 bg-purple-50 rounded-lg border-2 border-purple-100">
                    <input
                      type="checkbox"
                      id="featured"
                      checked={formData.isFeatured}
                      onChange={(e) => setFormData({ ...formData, isFeatured: e.target.checked })}
                      className="w-4 h-4 md:w-5 md:h-5 rounded border-slate-300 text-purple-600 focus:ring-2 focus:ring-purple-500/20"
                    />
                    <label htmlFor="featured" className="text-xs md:text-sm font-bold text-slate-700 cursor-pointer flex items-center gap-1.5">
                      <Star size={14} className="md:w-4 md:h-4 text-amber-500" fill="currentColor" />
                      {t('articles.featured')}
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs md:text-sm font-bold text-slate-700 mb-2">
                      {t('articles.status')}
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'draft' | 'published' })}
                      className="w-full px-3 md:px-4 py-2 md:py-3 rounded-lg border-2 border-slate-200 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 transition-all outline-none text-sm md:text-base"
                    >
                      <option value="draft">{t('articles.draft')}</option>
                      <option value="published">{t('articles.published')}</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="sticky bottom-0 bg-slate-50 border-t-2 border-slate-200 px-4 md:px-8 py-4 md:py-6 flex items-center justify-end gap-2 md:gap-4">
                <button
                  onClick={handleCloseModal}
                  className="px-4 md:px-6 py-2 md:py-3 border-2 border-slate-300 text-slate-700 rounded-lg font-bold hover:bg-slate-100 transition-all text-sm md:text-base"
                  disabled={saving}
                >
                  {t('articles.cancel')}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-1.5 md:gap-2 px-4 md:px-6 py-2 md:py-3 bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 text-white rounded-lg font-bold hover:shadow-xl hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed text-sm md:text-base"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="md:w-5 md:h-5 animate-spin" />
                      {language === 'ar' ? 'جاري الحفظ...' : 'Saving...'}
                    </>
                  ) : (
                    <>
                      <Save size={16} className="md:w-5 md:h-5" />
                      {editingArticle ? t('articles.update') : t('articles.publish')}
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ArticlesManagement;
