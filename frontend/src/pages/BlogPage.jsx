/**
 * Blog Page - AI-generated travel blog
 * Displays blog posts with category filtering and sidebar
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
  Share2, Facebook, Twitter, Linkedin, Link as LinkIcon, Home, BookOpen, Instagram
} from "lucide-react";
import { toast } from "sonner";

// Dynamic Banner
import DynamicPageBanner from "../components/DynamicPageBanner";

// Animated Background
import AnimatedBackground from "../components/AnimatedBackground";

// Compact Search Bar
import { CompactSearchBar } from "../components/CompactSearchBar";

const API = process.env.REACT_APP_BACKEND_URL + "/api";

// Share helper function
const sharePost = (platform, url, title) => {
  const shareUrls = {
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    twitter: `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    linkedin: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`,
    instagram: `https://www.instagram.com/`, // Instagram doesn't support direct sharing, opens profile
  };
  
  if (platform === 'copy') {
    navigator.clipboard.writeText(url);
    toast.success('Link copied to clipboard!');
    return;
  }
  
  window.open(shareUrls[platform], '_blank', 'width=600,height=400');
};

// Share Buttons Component
const ShareButtons = ({ url, title, size = 'sm', showLabel = false }) => {
  return (
    <div className="flex items-center gap-2">
      {showLabel && (
        <span className="text-sm text-muted-foreground flex items-center gap-1">
          <Share2 className="w-4 h-4" />
          Share:
        </span>
      )}
      <Button 
        size="icon" 
        variant="ghost" 
        className={size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); sharePost('facebook', url, title); }}
        title="Share on Facebook"
      >
        <Facebook className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </Button>
      <Button 
        size="icon" 
        variant="ghost" 
        className={size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); sharePost('twitter', url, title); }}
        title="Share on X (Twitter)"
      >
        <Twitter className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </Button>
      <Button 
        size="icon" 
        variant="ghost" 
        className={size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); sharePost('linkedin', url, title); }}
        title="Share on LinkedIn"
      >
        <Linkedin className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </Button>
      <Button 
        size="icon" 
        variant="ghost" 
        className={size === 'sm' ? 'h-8 w-8' : 'h-10 w-10'}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); sharePost('copy', url, title); }}
        title="Copy link"
      >
        <LinkIcon className={size === 'sm' ? 'w-4 h-4' : 'w-5 h-5'} />
      </Button>
    </div>
  );
};

// Freestays Logo component for blog posts
const FreestaysLogo = ({ show }) => {
  if (!show) return null;
  return (
    <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg px-3 py-1.5 shadow-md">
      <span className="text-primary font-bold text-sm">Freestays</span>
    </div>
  );
};

// Blog List Page
const BlogListPage = () => {
  const { t, i18n } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  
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
        
        const res = await axios.get(`${API}/blog?${params.toString()}`);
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
        const res = await axios.get(`${API}/blog/categories`);
        setCategories(res.data.categories || []);
      } catch (err) {
        console.error('Failed to load categories:', err);
      }
    };
    loadCategories();
  }, []);

  // Load recent posts
  useEffect(() => {
    const loadRecent = async () => {
      try {
        const res = await axios.get(`${API}/blog?limit=5&lang=${lang}`);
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
        <title>{t('blog.title', 'Travel Blog')} - Freestays</title>
        <meta name="description" content={t('blog.description', 'Travel tips, destination guides, and hotel advice from Freestays')} />
      </Helmet>

      {/* Banner */}
      <div className="relative z-10">
        <DynamicPageBanner page="blog" fallback={{
          title: t('blog.bannerTitle', 'Freestays Travel Blog'),
          subtitle: t('blog.bannerSubtitle', 'Expert travel tips, destination guides, and insider knowledge')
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
            <span className="font-medium">{t('blog.title', 'Blog')}</span>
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
                <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground opacity-50" />
                <p className="text-muted-foreground text-lg">
                  {t('blog.noPosts', 'No blog posts yet')}
                </p>
                <p className="text-sm text-muted-foreground mt-2">
                  {t('blog.checkBack', 'Check back soon for travel tips and guides!')}
                </p>
                {categoryFilter && (
                  <Button 
                    variant="link" 
                    onClick={() => { searchParams.delete('category'); setSearchParams(searchParams); }}
                  >
                    {t('blog.viewAllPosts', 'View all posts')}
                  </Button>
                )}
              </div>
            ) : (
              posts.map(post => {
                const postUrl = `${window.location.origin}/blog/${post.slug}`;
                return (
                <Card key={post.id} className="overflow-hidden group card-hover">
                  <Link to={`/blog/${post.slug}`}>
                    <div className="relative h-64 overflow-hidden">
                      {post.featured_image ? (
                        <img
                          src={post.featured_image}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                          <BookOpen className="w-16 h-16 text-primary/30" />
                        </div>
                      )}
                      {post.category?.name && (
                        <Badge 
                          className="absolute top-4 left-4 text-white"
                          style={{ backgroundColor: post.category.color }}
                        >
                          {post.category.name}
                        </Badge>
                      )}
                      <FreestaysLogo show={post.add_logo} />
                    </div>
                    <CardContent className="p-6">
                      <h2 className="text-2xl font-bold mb-3 group-hover:text-primary transition-colors">
                        {post.title}
                      </h2>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {post.created_at ? format(new Date(post.created_at), 'MMMM d, yyyy') : ''}
                        </span>
                      </div>
                      <p className="text-muted-foreground line-clamp-3">
                        {post.excerpt}
                      </p>
                      <div className="mt-4 flex items-center justify-between">
                        <span className="text-primary font-medium flex items-center gap-1 group-hover:gap-2 transition-all">
                          {t('blog.readMore', 'Read More')}
                          <ArrowRight className="w-4 h-4" />
                        </span>
                        <ShareButtons url={postUrl} title={post.title} size="sm" />
                      </div>
                    </CardContent>
                  </Link>
                </Card>
              )})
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
                <h3 className="font-bold text-lg mb-3">{t('blog.aboutBlog', 'About Our Blog')}</h3>
                <p className="text-muted-foreground text-sm">
                  {t('blog.aboutText', 'Our blog shares fresh travel inspiration, destination highlights, and smart hotel insights every day. Explore real possibilities with curated content that showcases commission-free stays, flexible meal packages, and the freedom to travel your way.')}
                </p>
              </CardContent>
            </Card>

            {/* Categories */}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-bold text-lg mb-4">{t('blog.categories', 'Categories')}</h3>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <button
                      key={cat.slug}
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
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Posts */}
            {recentPosts.length > 0 && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-4">{t('blog.recentPosts', 'Recent Posts')}</h3>
                  <div className="space-y-4">
                    {recentPosts.slice(0, 5).map(post => (
                      <Link 
                        key={post.id} 
                        to={`/blog/${post.slug}`}
                        className="flex gap-3 group"
                      >
                        {post.featured_image ? (
                          <img
                            src={post.featured_image}
                            alt=""
                            className="w-20 h-14 object-cover rounded flex-shrink-0"
                          />
                        ) : (
                          <div className="w-20 h-14 bg-primary/10 rounded flex-shrink-0 flex items-center justify-center">
                            <BookOpen className="w-5 h-5 text-primary/40" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-medium line-clamp-2 group-hover:text-primary transition-colors">
                            {post.title}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {post.created_at ? format(new Date(post.created_at), 'MMM d') : ''}
                          </p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// Single Blog Article Page
const BlogArticlePage = () => {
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
        const res = await axios.get(`${API}/blog/${slug}?lang=${lang}`);
        setPost(res.data);
      } catch (err) {
        console.error('Failed to load post:', err);
        navigate('/blog');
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
    };
    
    if (platform === 'copy') {
      navigator.clipboard.writeText(url);
      alert(t('blog.linkCopied', 'Link copied!'));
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

  if (!post) return null;

  return (
    <div className="min-h-screen bg-background">
      {/* Animated Background */}
      <AnimatedBackground variant="full" opacity={0.6} />
      
      <Helmet>
        <title>{post.title} - Freestays Blog</title>
        <meta name="description" content={post.excerpt} />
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
            <Link to="/blog" className="text-muted-foreground hover:text-foreground">
              {t('blog.title', 'Blog')}
            </Link>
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
              <Calendar className="w-4 h-4" />
              {post.created_at ? format(new Date(post.created_at), 'MMMM d, yyyy') : ''}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="mb-8 rounded-xl overflow-hidden relative">
            <img
              src={post.featured_image}
              alt={post.title}
              className="w-full h-auto"
            />
            <FreestaysLogo show={post.add_logo} />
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

        {/* Share Section */}
        <Card className="p-6 mb-8 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-lg flex items-center gap-2 mb-1">
                <Share2 className="w-5 h-5 text-primary" />
                {t('blog.shareArticle', 'Share this article')}
              </h3>
              <p className="text-sm text-muted-foreground">
                {t('blog.shareHelp', 'Help others discover this travel inspiration!')}
              </p>
            </div>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" onClick={() => handleShare('facebook')} title="Share on Facebook" className="hover:bg-blue-50 hover:border-blue-300">
                <Facebook className="w-5 h-5 text-blue-600" />
              </Button>
              <Button size="icon" variant="outline" onClick={() => handleShare('twitter')} title="Share on X (Twitter)" className="hover:bg-slate-50 hover:border-slate-300">
                <Twitter className="w-5 h-5" />
              </Button>
              <Button size="icon" variant="outline" onClick={() => handleShare('linkedin')} title="Share on LinkedIn" className="hover:bg-blue-50 hover:border-blue-300">
                <Linkedin className="w-5 h-5 text-blue-700" />
              </Button>
              <Button size="icon" variant="outline" onClick={() => handleShare('copy')} title="Copy link" className="hover:bg-green-50 hover:border-green-300">
                <LinkIcon className="w-5 h-5 text-green-600" />
              </Button>
            </div>
          </div>
        </Card>

        {/* Related Posts */}
        {post.related_posts?.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-bold mb-6">{t('blog.relatedPosts', 'Related Posts')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {post.related_posts.map((related, idx) => (
                <Link 
                  key={idx}
                  to={`/blog/${related.slug}`}
                  className="group"
                >
                  <Card className="overflow-hidden h-full">
                    {related.featured_image ? (
                      <img
                        src={related.featured_image}
                        alt=""
                        className="w-full h-40 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-40 bg-primary/10 flex items-center justify-center">
                        <BookOpen className="w-8 h-8 text-primary/30" />
                      </div>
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

        {/* Back to Blog */}
        <div className="mt-8 text-center">
          <Button variant="outline" asChild>
            <Link to="/blog">
              <ChevronLeft className="w-4 h-4 mr-2" />
              {t('blog.backToBlog', 'Back to Blog')}
            </Link>
          </Button>
        </div>
      </article>
    </div>
  );
};

export { BlogListPage, BlogArticlePage };
