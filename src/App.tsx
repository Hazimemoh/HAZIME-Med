import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  RefreshCw, 
  ChevronRight, 
  ChevronLeft, 
  Clock, 
  ExternalLink,
  TrendingUp,
  Newspaper,
  Search,
  Menu,
  X,
  Share2,
  Bookmark,
  ArrowRight,
  ArrowLeft,
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone
} from 'lucide-react';
import { fetchTopStories, translateArticle } from './services/newsService';
import { TranslatedArticle, Language } from './types';

const CATEGORIES = [
  'home', 'world', 'politics', 'technology', 'science', 'health', 'business', 'arts', 'fashion', 'food', 'travel'
];

export default function App() {
  const [articles, setArticles] = useState<TranslatedArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<Language>('ar'); // Default to Arabic as requested
  const [category, setCategory] = useState('home');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [selectedArticle, setSelectedArticle] = useState<TranslatedArticle | null>(null);
  const [breakingNews, setBreakingNews] = useState<TranslatedArticle[]>([]);

  const loadNews = useCallback(async (cat: string, lang: Language) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchTopStories(cat);
      
      if (lang === 'ar') {
        const toTranslate = data.slice(0, 12);
        const translated = await Promise.all(toTranslate.map(translateArticle));
        const finalArticles = [...translated, ...data.slice(12)];
        setArticles(finalArticles);
        if (cat === 'home') setBreakingNews(translated.slice(0, 5));
      } else {
        setArticles(data);
        if (cat === 'home') setBreakingNews(data.slice(0, 5));
      }
      setLastUpdated(new Date());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load news. Please check your connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews(category, language);
    
    const interval = setInterval(() => {
      loadNews(category, language);
    }, 10 * 60 * 1000);

    return () => clearInterval(interval);
  }, [category, language, loadNews]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'ar' : 'en');
  };

  const isRTL = language === 'ar';

  return (
    <div className={`min-h-screen bg-[#F4F7F6] text-[#1A1A1A] font-sans ${isRTL ? 'rtl' : 'ltr'}`} dir={isRTL ? 'rtl' : 'ltr'}>
      {/* Breaking News Ticker */}
      <div className="bg-red-600 text-white py-2 overflow-hidden relative z-[60] shadow-md">
        <div className="max-w-7xl mx-auto px-4 flex items-center">
          <div className="bg-white text-red-600 px-3 py-0.5 font-black text-sm rounded-sm z-10 flex-shrink-0 flex items-center gap-1">
            <span className="animate-pulse">●</span>
            {language === 'ar' ? 'عاجل' : 'BREAKING'}
          </div>
          <div className="flex-grow overflow-hidden relative h-6 mx-4">
            <motion.div 
              animate={{ x: isRTL ? ['100%', '-100%'] : ['-100%', '100%'] }}
              transition={{ repeat: Infinity, duration: 30, ease: "linear" }}
              className="absolute whitespace-nowrap flex gap-12 items-center"
            >
              {breakingNews.length > 0 ? breakingNews.map((news, i) => (
                <span key={i} className="text-sm font-bold cursor-pointer hover:underline" onClick={() => setSelectedArticle(news)}>
                  {language === 'ar' && news.translatedTitle ? news.translatedTitle : news.title}
                </span>
              )) : (
                <span className="text-sm font-bold">
                  {language === 'ar' ? 'جاري تحميل الأخبار العاجلة...' : 'Loading breaking news...'}
                </span>
              )}
            </motion.div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            {/* Logo */}
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setCategory('home')}>
              <div className="bg-indigo-600 p-2 rounded-lg">
                <Newspaper className="w-6 h-6 text-white" />
              </div>
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tighter text-indigo-900 leading-none">
                  {language === 'en' ? 'GLOBAL PULSE' : 'نبض العالم'}
                </span>
                <span className="text-[10px] font-bold text-indigo-500 tracking-[0.2em] uppercase mt-1">
                  {language === 'en' ? 'News Agency' : 'وكالة أنباء'}
                </span>
              </div>
            </div>

            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-6 rtl:space-x-reverse">
              {CATEGORIES.slice(0, 8).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`text-sm font-bold capitalize transition-all relative py-2 ${
                    category === cat ? 'text-indigo-600' : 'text-gray-500 hover:text-indigo-400'
                  }`}
                >
                  {language === 'en' ? cat : translateCategory(cat)}
                  {category === cat && (
                    <motion.div layoutId="activeCat" className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 rounded-full" />
                  )}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center bg-gray-100 rounded-full px-3 py-1.5 border border-gray-200">
                <Search className="w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder={language === 'ar' ? 'بحث...' : 'Search...'} 
                  className="bg-transparent border-none focus:ring-0 text-xs w-24 md:w-32 px-2"
                />
              </div>

              <button 
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-gray-200 hover:border-indigo-600 hover:text-indigo-600 transition-all text-sm font-bold"
              >
                <Globe className="w-4 h-4" />
                <span className="hidden md:inline">{language === 'en' ? 'العربية' : 'English'}</span>
              </button>
              
              <button 
                className="lg:hidden p-2 rounded-lg bg-gray-100"
                onClick={() => setIsMenuOpen(!isMenuOpen)}
              >
                {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-gray-200 overflow-hidden shadow-xl"
          >
            <div className="p-6 grid grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => {
                    setCategory(cat);
                    setIsMenuOpen(false);
                  }}
                  className={`text-sm py-3 px-4 rounded-xl font-bold capitalize transition-all ${
                    category === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {language === 'en' ? cat : translateCategory(cat)}
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-10 pb-6 border-b-2 border-indigo-900/10">
          <div className="flex items-center gap-4">
            <div className="w-2 h-10 bg-indigo-600 rounded-full" />
            <h1 className="text-3xl md:text-4xl font-black text-gray-900 capitalize tracking-tight">
              {language === 'en' ? category : translateCategory(category)}
            </h1>
          </div>
          <div className="mt-4 md:mt-0 flex items-center gap-4">
            <div className="flex items-center gap-2 text-gray-500 text-sm font-bold bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
              <Clock className="w-4 h-4 text-indigo-500" />
              {language === 'en' ? 'Updated: ' : 'تحديث: '}
              {lastUpdated.toLocaleTimeString()}
            </div>
            <button 
              onClick={() => loadNews(category, language)}
              className="p-2.5 rounded-full bg-indigo-600 text-white hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200"
            >
              <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border-r-4 border-red-600 text-red-700 px-6 py-5 rounded-xl mb-10 shadow-sm flex items-center gap-4"
          >
            <div className="bg-red-600 text-white p-2 rounded-full">
              <X className="w-5 h-5" />
            </div>
            <span className="font-bold">{error}</span>
          </motion.div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white rounded-3xl p-4 shadow-sm border border-gray-100">
                <div className="bg-gray-200 aspect-[16/10] rounded-2xl mb-6 animate-pulse" />
                <div className="h-8 bg-gray-200 rounded-lg w-3/4 mb-4 animate-pulse" />
                <div className="h-4 bg-gray-200 rounded-lg w-full mb-2 animate-pulse" />
                <div className="h-4 bg-gray-200 rounded-lg w-5/6 animate-pulse" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {articles.map((article, idx) => (
              <motion.article
                key={article.url + idx}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group bg-white rounded-3xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-2xl transition-all duration-500 flex flex-col cursor-pointer"
                onClick={() => setSelectedArticle(article)}
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img 
                    src={article.multimedia?.[0]?.url || `https://picsum.photos/seed/${article.section + idx}/800/500`}
                    alt={article.title}
                    className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute top-5 left-5 rtl:left-auto rtl:right-5">
                    <span className="px-4 py-1.5 bg-indigo-600 text-white text-[10px] font-black rounded-full uppercase tracking-widest shadow-lg">
                      {article.section}
                    </span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                </div>
                
                <div className="p-8 flex-grow flex flex-col">
                  <div className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4">
                    <Clock className="w-3 h-3" />
                    {new Date(article.published_date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US')}
                  </div>
                  <h2 className="text-xl font-black text-gray-900 mb-4 line-clamp-2 group-hover:text-indigo-600 transition-colors leading-tight">
                    {language === 'ar' && article.translatedTitle ? article.translatedTitle : article.title}
                  </h2>
                  <p className="text-gray-500 text-sm mb-8 line-clamp-3 leading-relaxed font-medium">
                    {language === 'ar' && article.translatedAbstract ? article.translatedAbstract : article.abstract}
                  </p>
                  
                  <div className="mt-auto pt-6 border-t border-gray-50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-xs">
                        {article.byline?.charAt(3) || 'N'}
                      </div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-tight max-w-[120px] truncate">
                        {article.byline?.replace('By ', '')}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-indigo-600 text-xs font-black uppercase tracking-widest group-hover:translate-x-1 rtl:group-hover:-translate-x-1 transition-transform">
                      {language === 'en' ? 'Details' : 'التفاصيل'}
                      {isRTL ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                    </div>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </main>

      {/* Article Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-10"
          >
            <div className="absolute inset-0 bg-indigo-950/80 backdrop-blur-md" onClick={() => setSelectedArticle(null)} />
            <motion.div 
              initial={{ y: 50, opacity: 0, scale: 0.9 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.9 }}
              className="relative bg-white w-full max-w-5xl max-h-full overflow-hidden rounded-[2.5rem] shadow-2xl flex flex-col"
            >
              {/* Modal Header */}
              <div className="absolute top-6 right-6 z-10 flex gap-2">
                <button className="p-3 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 transition-all">
                  <Share2 className="w-5 h-5" />
                </button>
                <button className="p-3 rounded-full bg-white/20 backdrop-blur-md text-white hover:bg-white/40 transition-all">
                  <Bookmark className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => setSelectedArticle(null)}
                  className="p-3 rounded-full bg-red-600 text-white hover:bg-red-700 transition-all shadow-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="overflow-y-auto flex-grow">
                <div className="relative h-80 md:h-[450px]">
                  <img 
                    src={selectedArticle.multimedia?.[0]?.url || `https://picsum.photos/seed/${selectedArticle.section}/1200/800`}
                    alt={selectedArticle.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-white/20 to-transparent" />
                  <div className="absolute bottom-10 left-10 right-10">
                    <span className="px-4 py-1.5 bg-indigo-600 text-white text-xs font-black rounded-full uppercase tracking-widest mb-6 inline-block">
                      {selectedArticle.section}
                    </span>
                    <h2 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight">
                      {language === 'ar' && selectedArticle.translatedTitle ? selectedArticle.translatedTitle : selectedArticle.title}
                    </h2>
                  </div>
                </div>

                <div className="px-10 pb-20 max-w-4xl mx-auto">
                  <div className="flex flex-wrap items-center gap-6 py-8 border-b border-gray-100 mb-10">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-indigo-600 flex items-center justify-center text-white font-black">
                        {selectedArticle.byline?.charAt(3) || 'N'}
                      </div>
                      <div>
                        <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
                          {language === 'ar' ? 'بواسطة' : 'WRITTEN BY'}
                        </div>
                        <div className="text-sm font-bold text-gray-900">
                          {selectedArticle.byline?.replace('By ', '')}
                        </div>
                      </div>
                    </div>
                    <div className="h-10 w-px bg-gray-100 hidden md:block" />
                    <div>
                      <div className="text-xs font-black text-gray-400 uppercase tracking-widest">
                        {language === 'ar' ? 'تاريخ النشر' : 'PUBLISHED ON'}
                      </div>
                      <div className="text-sm font-bold text-gray-900">
                        {new Date(selectedArticle.published_date).toLocaleDateString(language === 'ar' ? 'ar-EG' : 'en-US', { dateStyle: 'long' })}
                      </div>
                    </div>
                  </div>

                  <div className="prose prose-indigo max-w-none">
                    <p className="text-xl md:text-2xl text-gray-600 leading-relaxed font-medium mb-10 italic border-r-4 border-indigo-600 pr-6">
                      {language === 'ar' && selectedArticle.translatedAbstract ? selectedArticle.translatedAbstract : selectedArticle.abstract}
                    </p>
                    
                    <div className="bg-gray-50 p-8 rounded-3xl border border-gray-100 mb-10">
                      <h3 className="text-lg font-black text-indigo-900 mb-4">
                        {language === 'ar' ? 'ملاحظة من المحرر' : 'Editor\'s Note'}
                      </h3>
                      <p className="text-gray-600 text-sm leading-relaxed">
                        {language === 'ar' 
                          ? 'نظراً لسياسات حقوق النشر، يتم عرض الملخص فقط هنا. يمكنك قراءة المقال الكامل على الموقع الرسمي لنيويورك تايمز عبر الرابط أدناه.' 
                          : 'Due to copyright policies, only the abstract is displayed here. You can read the full article on the official New York Times website via the link below.'}
                      </p>
                    </div>

                    <a 
                      href={selectedArticle.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-200 group"
                    >
                      {language === 'ar' ? 'قراءة المقال كاملاً' : 'Read Full Article'}
                      {isRTL ? <ArrowLeft className="w-6 h-6 group-hover:-translate-x-2 transition-transform" /> : <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />}
                    </a>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Professional Footer */}
      <footer className="bg-indigo-950 text-white pt-20 pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-20">
            {/* Brand Section */}
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="bg-white p-2 rounded-lg">
                  <Newspaper className="w-6 h-6 text-indigo-950" />
                </div>
                <span className="text-2xl font-black tracking-tighter">
                  {language === 'en' ? 'GLOBAL PULSE' : 'نبض العالم'}
                </span>
              </div>
              <p className="text-indigo-200/60 text-sm leading-relaxed font-medium">
                {language === 'en' 
                  ? 'Your trusted source for real-time global news, powered by advanced AI and the New York Times network.' 
                  : 'مصدرك الموثوق للأخبار العالمية في الوقت الفعلي، مدعوم بالذكاء الاصطناعي المتقدم وشبكة نيويورك تايمز.'}
              </p>
              <div className="flex gap-4">
                {[Facebook, Twitter, Instagram, Youtube].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white hover:text-indigo-950 transition-all">
                    <Icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Quick Links */}
            <div>
              <h3 className="text-lg font-black mb-8 border-b border-white/10 pb-4">
                {language === 'en' ? 'Categories' : 'الأقسام'}
              </h3>
              <div className="grid grid-cols-2 gap-4">
                {CATEGORIES.slice(0, 8).map((cat) => (
                  <button 
                    key={cat} 
                    onClick={() => { setCategory(cat); window.scrollTo(0, 0); }}
                    className="text-indigo-200/60 hover:text-white text-sm font-bold text-right rtl:text-right ltr:text-left transition-colors capitalize"
                  >
                    {language === 'en' ? cat : translateCategory(cat)}
                  </button>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="text-lg font-black mb-8 border-b border-white/10 pb-4">
                {language === 'en' ? 'Newsletter' : 'النشرة البريدية'}
              </h3>
              <p className="text-indigo-200/60 text-sm mb-6 font-medium">
                {language === 'en' ? 'Subscribe to get the latest news in your inbox.' : 'اشترك للحصول على آخر الأخبار في بريدك الإلكتروني.'}
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder={language === 'ar' ? 'بريدك الإلكتروني' : 'Your Email'} 
                  className="bg-white/10 border-none rounded-xl px-4 py-3 text-sm w-full focus:ring-2 focus:ring-indigo-500"
                />
                <button className="bg-white text-indigo-950 p-3 rounded-xl hover:bg-indigo-100 transition-all">
                  <Mail className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-lg font-black mb-8 border-b border-white/10 pb-4">
                {language === 'en' ? 'Contact Us' : 'اتصل بنا'}
              </h3>
              <div className="space-y-4">
                <div className="flex items-center gap-3 text-indigo-200/60">
                  <Mail className="w-5 h-5" />
                  <span className="text-sm font-bold">contact@globalpulse.news</span>
                </div>
                <div className="flex items-center gap-3 text-indigo-200/60">
                  <Phone className="w-5 h-5" />
                  <span className="text-sm font-bold">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center gap-3 text-indigo-200/60">
                  <Globe className="w-5 h-5" />
                  <span className="text-sm font-bold">www.globalpulse.news</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-10 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
            <p className="text-indigo-200/40 text-xs font-bold uppercase tracking-widest">
              © 2026 Global Pulse News Agency. All rights reserved.
            </p>
            <div className="flex gap-8 text-indigo-200/40 text-xs font-bold uppercase tracking-widest">
              <a href="#" className="hover:text-white transition-colors">Privacy Policy</a>
              <a href="#" className="hover:text-white transition-colors">Terms of Service</a>
              <a href="#" className="hover:text-white transition-colors">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

function translateCategory(cat: string): string {
  const map: Record<string, string> = {
    'home': 'الرئيسية',
    'world': 'العالم',
    'politics': 'السياسة',
    'technology': 'التكنولوجيا',
    'science': 'العلوم',
    'health': 'الصحة',
    'business': 'الأعمال',
    'arts': 'الفنون',
    'fashion': 'الموضة',
    'food': 'الطعام',
    'travel': 'السفر'
  };
  return map[cat] || cat;
}
