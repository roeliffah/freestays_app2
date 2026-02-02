/**
 * News Page - Public blog/news listing
 * Displays news posts with category filtering and sidebar
 */

import React, { useState, useEffect } from "react";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { format } from "date-fns";
import { useTranslation } from "react-i18next";
import { Helmet } from "react-helmet-async";

// UI Components
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

// Icons
import { 
  ArrowRight, Calendar, User, Tag, ChevronLeft, ChevronRight,
  Share2, Facebook, Twitter, Linkedin, Link as LinkIcon, Home
} from "lucide-react";

// Dynamic Banner
import DynamicPageBanner from "../components/DynamicPageBanner";

// Animated Background
import AnimatedBackground from "../components/AnimatedBackground";

// Compact Search Bar
import { CompactSearchBar } from "../components/CompactSearchBar";

const API = process.env.REACT_APP_BACKEND_URL + "/api";

// News List Page
const NewsListPage = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [recentPosts, setRecentPosts] = useState([]);
  
  const categoryFilter = searchParams.get('category') || '';
  const lang = i18n.language || 'en';

  // Load posts
  useEffect(() => {
    const loadPosts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        params.append('page', currentPage);
        params.append('limit', 10);
        params.append('lang', lang);
        if (categoryFilter) params.append('category', categoryFilter);
        
        const res = await axios.get(`${API}/news?${params.toString()}`);
        setPosts(res.data.posts || []);
        setTotalPages(res.data.pages || 1);
      } catch (err) {
        console.error('Failed to load posts:', err);
      } finally {
        setLoading(false);
      }
    };
    loadPosts();
  }, [currentPage, categoryFilter, lang]);

  // Load categories
  useEffect(() => {
    const loadCategories = async () => {
      try {
        const res = await axios.get(`${API}/news/categories?lang=${lang}`);
        setCategories(res.data.categories || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, [lang]);

  // Load recent posts
  useEffect(() => {
    const loadRecent = async () => {
      try {
        const res = await axios.get(`${API}/news?limit=5&lang=${lang}`);
        setRecentPosts(res.data.posts || []);
      } catch (err) {
        console.error('Failed to load recent posts:', err);
      }
    };
    loadRecent();
  }, [lang]);

  const handleCategoryClick = (slug) => {
    if (slug === categoryFilter) {
      searchParams.delete('category');
    } else {
      searchParams.set('category', slug);
    }
    setSearchParams(searchParams);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-background pt-20">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      <Helmet>
        <title>{t('news.title', 'News')} - Freestays</title>
        <meta name="description" content={t('news.description', 'Latest news and travel tips from Freestays')} />
      </Helmet>

      {/* Banner */}
      <div className="relative z-10">
        <DynamicPageBanner page="news" fallback={{
          title: t('news.bannerTitle', 'News from Freestays'),
          subtitle: t('news.bannerSubtitle', 'Travel tips, destination guides, and company updates')
        }} />
      </div>
      
      {/* Search Bar */}
      <div className="relative z-10">
        <CompactSearchBar />
      </div>

      {/* Breadcrumb */}
      <div className="bg-secondary/50 backdrop-blur-sm py-3 relative z-10">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm">
            <Link to="/" className="text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Home className="w-4 h-4" />
              {t('common.home', 'Home')}
            </Link>
            <span className="text-muted-foreground">/</span>
            <span className="font-medium">{t('news.title', 'News')}</span>
            {categoryFilter && (
              <>
                <span className="text-muted-foreground">/</span>
                <span className="font-medium">
                  {categories.find(c => c.slug === categoryFilter)?.name || categoryFilter}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Posts */}
          <div className="lg:col-span-2 space-y-8">
            {loading ? (
              // Loading skeletons
              [...Array(3)].map((_, i) => (
                <Card key={i} className="overflow-hidden">
                  <Skeleton className="h-64 w-full" />
                  <CardContent className="p-6 space-y-3">
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-2/3" />
                  </CardContent>
                </Card>
              ))
            ) : posts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  {t('news.noPosts', 'No posts found')}
                </p>
                {categoryFilter && (
                  <Button 
                    variant="link" 
                    onClick={() => { searchParams.delete('category'); setSearchParams(searchParams); }}
                  >
                    {t('news.viewAllPosts', 'View all posts')}
                  </Button>
                )}
              </div>
            ) : (
              posts.map(post => (
                <Card key={post.id} className="overflow-hidden group card-hover">
                  <Link to={`/news/${post.slug}`}>
                    {post.featured_image && (
                      <div className="relative h-64 overflow-hidden">
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {post.category?.name && (
                          <Badge 
                            className="absolute top-4 left-4 text-white"
                            style={{ backgroundColor: post.category.color }}
                          >
                            {post.category.name}
                          </Badge>
                        )}
                      </div>
                    )}
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          {post.author || 'Freestays'}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {post.created_at ? format(new Date(post.created_at), 'MMMM d, yyyy') : ''}
                        </span>
                      </div>
                      <p className="text-muted-foreground line-clamp-3">
                        {post.excerpt}
                      </p>
                      <div className="mt-4">
                        <span className="text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          {t('news.readMore', 'Read More')}
                          <ArrowRight className="w-4 h-4" />
                        </span>
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              ))
            )}

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 pt-8">
                <Button
                  variant="outline"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage(p => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" />
                  {t('common.previous', 'Previous')}
                </Button>
                <span className="text-sm text-muted-foreground">
                  {t('common.pageOf', 'Page {{current}} of {{total}}', { current: currentPage, total: totalPages })}
                </span>
                <Button
                  variant="outline"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage(p => p + 1)}
                >
                  {t('common.next', 'Next')}
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-8">
            {/* About Section */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-3">{t('news.aboutUs', 'About Freestays')}</h3>
                <p className="text-muted-foreground text-sm">
                  {t('news.aboutText', 'Freestays helps you discover incredible hotels and travel experiences. Our blog covers travel tips, destination guides, and insider knowledge to make your trips unforgettable.')}
                </p>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">{t('news.categories', 'Categories')}</h3>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat.id}
                      onClick={() => handleCategoryClick(cat.slug)}
                      className={`w-full flex items-center justify-between p-2 rounded-lg text-left transition-colors ${
                        categoryFilter === cat.slug 
                          ? 'bg-primary text-primary-foreground' 
                          : 'hover:bg-secondary'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <div 
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: cat.color }}
                        />
                        {cat.name}
                      </span>
                      <Badge variant="secondary" className={categoryFilter === cat.slug ? 'bg-primary-foreground/20' : ''}>
                        {cat.post_count}
                      </Badge>
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Posts */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">{t('news.recentPosts', 'Recent News')}</h3>
                <div className="space-y-4">
                  {recentPosts.slice(0, 5).map(post => (
                    <Link 
                      key={post.id} 
                      to={`/news/${post.slug}`}
                      className="flex gap-3 group"
                    >
                      {post.featured_image && (
                        <img
                          src={post.featured_image}
                          alt=""
                          className="w-20 h-14 object-cover rounded flex-shrink-0"
                        />
                      )}
                      <div className="min-w-0">
                        {post.category?.name && (
                          <Badge 
                            variant="secondary" 
                            className="text-xs mb-1"
                            style={{ backgroundColor: post.category.color + '20', color: post.category.color }}
                          >
                            {post.category.name}
                          </Badge>
                        )}
                        <p className="text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors">
                          {post.title}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

// Single News Article Page
const NewsArticlePage = () => {
  const { slug } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const lang = i18n.language || 'en';

  useEffect(() => {
    const loadPost = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`${API}/news/${slug}?lang=${lang}`);
        setPost(res.data);
      } catch (err) {
        console.error('Failed to load post:', err);
        navigate('/news');
      } finally {
        setLoading(false);
      }
    };
    loadPost();
  }, [slug, lang, navigate]);

  const handleShare = (platform) => {
    const url = window.location.href;
    const title = post?.title || '';
    
    const shareUrls = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
      linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
      copy: null
    };
    
    if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert(t('news.linkCopied', 'Link copied to clipboard!'));
    } else {
      window.open(shareUrls[platform], '_blank', 'width=600,height=400');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <AnimatedBackground variant="full" opacity={0.6} />
        <div className="max-w-4xl mx-auto px-4 py-12 space-y-6 relative z-10">
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-96 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </div>
      </div>
    );
  }

  if (!post) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      <Helmet>
        <title>{post.seo_title || post.title} - Freestays</title>
        <meta name="description" content={post.seo_description || post.excerpt} />
        {!post.allow_indexing && <meta name="robots" content="noindex, nofollow" />}
        <meta property="og:title" content={post.title} />
        <meta property="og:description" content={post.excerpt} />
        {post.featured_image && <meta property="og:image" content={post.featured_image} />}
      </Helmet>

      {/* Search Bar */}
      <div className="relative z-10">
        <CompactSearchBar />
      </div>

      {/* Breadcrumb */}
      <div className="bg-secondary/50 backdrop-blur-sm py-3 relative z-10">
        <div className="max-w-4xl mx-auto px-4">
          <nav className="flex items-center gap-2 text-sm flex-wrap">
            <Link to="/" className="text-muted-foreground hover:text-foreground flex items-center gap-1">
              <Home className="w-4 h-4" />
              {t('common.home', 'Home')}
            </Link>
            <span className="text-muted-foreground">/</span>
            <Link to="/news" className="text-muted-foreground hover:text-foreground">
              {t('news.title', 'News')}
            </Link>
            {post.category?.name && (
              <>
                <span className="text-muted-foreground">/</span>
                <Link 
                  to={`/news?category=${post.category.slug}`}
                  className="text-muted-foreground hover:text-foreground"
                >
                  {post.category.name}
                </Link>
              </>
            )}
            <span className="text-muted-foreground">/</span>
            <span className="font-medium truncate max-w-xs">{post.title}</span>
          </nav>
        </div>
      </div>

      {/* Article */}
      <article className="max-w-4xl mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <header className="mb-8">
          {post.category?.name && (
            <Badge 
              className="mb-4 text-white"
              style={{ backgroundColor: post.category.color }}
            >
              {post.category.name}
            </Badge>
          )}
          <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>
          <div className="flex flex-wrap items-center gap-4 text-muted-foreground">
            <span className="flex items-center gap-2">
              <User className="w-4 h-4" />
              {post.author || 'Freestays'}
            </span>
            <span className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              {post.created_at ? format(new Date(post.created_at), 'MMMM d, yyyy') : ''}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="mb-8 rounded-xl overflow-hidden">
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-auto"
            />
          </div>
        )}

        {/* Content */}
        <div 
          className="prose prose-lg max-w-none mb-8"
          dangerouslySetInnerHTML={{ __html: post.content }}
        />

        {/* Tags */}
        {post.tags?.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 mb-8">
            <Tag className="w-4 h-4 text-muted-foreground" />
            {post.tags.map(tag => (
              <Badge key={tag} variant="secondary">{tag}</Badge>
            ))}
          </div>
        )}

        <Separator className="my-8" />

        {/* Share */}
        <div className="flex flex-wrap items-center gap-4 mb-8">
          <span className="font-medium flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            {t('news.share', 'Share this article')}:
          </span>
          <div className="flex gap-2">
            <Button size="icon" variant="outline" onClick={() => handleShare('facebook')}>
              <Facebook className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={() => handleShare('twitter')}>
              <Twitter className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={() => handleShare('linkedin')}>
              <Linkedin className="w-4 h-4" />
            </Button>
            <Button size="icon" variant="outline" onClick={() => handleShare('copy')}>
              <LinkIcon className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Related Posts */}
        {post.related_posts?.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">{t('news.relatedPosts', 'Related Articles')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {post.related_posts.map((related, idx) => (
                <Link 
                  key={idx}
                  to={`/news/${related.slug}`}
                  className="group"
                >
                  <Card className="overflow-hidden h-full">
                    {related.featured_image && (
                      <img
                        src={related.featured_image}
                        alt=""
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    )}
                    <CardContent className="p-4">
                      <h3 className="font-semibold group-hover:text-primary transition-colors line-clamp-2">
                        {related.title}
                      </h3>
                      <p className="text-sm text-muted-foreground mt-2">
                        {related.created_at ? format(new Date(related.created_at), 'MMM d, yyyy') : ''}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back to News */}
        <div className="mt-8 text-center">
          <Button variant="outline" asChild>
            <Link to="/news">
              <ChevronLeft className="w-4 h-4 mr-2" />
              {t('news.backToNews', 'Back to News')}
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
};

export { NewsListPage, NewsArticlePage };
