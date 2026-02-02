/**
 * News Management Component for Admin Dashboard
 * Handles CRUD operations for news posts and categories
 */

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { format } from "date-fns";
import { toast } from "sonner";

// UI Components
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";

// Icons
import { 
  Search, Plus, Edit, Trash2, Save, Eye, Loader2, X, 
  FileText, Tag, Globe, Check, Image as ImageIcon, ExternalLink, ChevronLeft
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Supported languages
const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', flag: '🇬🇧' },
  { code: 'nl', name: 'Dutch', flag: '🇳🇱' },
  { code: 'de', name: 'German', flag: '🇩🇪' },
  { code: 'fr', name: 'French', flag: '🇫🇷' },
  { code: 'es', name: 'Spanish', flag: '🇪🇸' },
  { code: 'it', name: 'Italian', flag: '🇮🇹' },
  { code: 'pl', name: 'Polish', flag: '🇵🇱' },
  { code: 'sv', name: 'Swedish', flag: '🇸🇪' },
  { code: 'da', name: 'Danish', flag: '🇩🇰' },
  { code: 'no', name: 'Norwegian', flag: '🇳🇴' },
  { code: 'tr', name: 'Turkish', flag: '🇹🇷' }
];

// Safe toast wrapper
const safeToast = {
  error: (msg) => toast.error(typeof msg === 'string' ? msg : 'An error occurred'),
  success: (msg) => toast.success(typeof msg === 'string' ? msg : 'Success'),
};

const getErrorMessage = (error, fallback = 'An error occurred') => {
  try {
    const detail = error?.response?.data?.detail;
    if (typeof detail === 'string') return detail;
    return fallback;
  } catch {
    return fallback;
  }
};

// Generate slug from title
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim();
};

const NewsManagement = ({ token, onMediaSelect }) => {
  // State
  const [view, setView] = useState('list'); // 'list', 'edit', 'categories'
  const [posts, setPosts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  
  // List filters
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCategory, setFilterCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Editor state
  const [editingPost, setEditingPost] = useState(null);
  const [selectedLang, setSelectedLang] = useState('en');
  const [postForm, setPostForm] = useState({
    slug: '',
    status: 'draft',
    category_id: '',
    tags: [],
    featured_image: '',
    allow_indexing: true,
    translations: {}
  });
  
  // Category editor
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryForm, setCategoryForm] = useState({
    slug: '',
    color: '#2563eb',
    translations: {}
  });
  
  // Tag input
  const [tagInput, setTagInput] = useState('');
  
  // Media picker dialog
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  // Load posts
  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', currentPage);
      params.append('limit', 20);
      if (searchTerm) params.append('search', searchTerm);
      if (filterStatus !== 'all') params.append('status', filterStatus);
      if (filterCategory !== 'all') params.append('category', filterCategory);
      
      const res = await axios.get(`${API}/admin/news?${params.toString()}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(res.data.posts || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to load posts'));
    } finally {
      setLoading(false);
    }
  }, [token, currentPage, searchTerm, filterStatus, filterCategory]);

  // Load categories
  const loadCategories = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/news/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setCategories(res.data.categories || []);
    } catch (err) {
      console.error('Failed to load categories:', err);
    }
  }, [token]);

  // Initial load
  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    if (view === 'list') {
      loadPosts();
    }
  }, [view, loadPosts]);

  // Create new post
  const handleNewPost = () => {
    setEditingPost(null);
    setPostForm({
      slug: '',
      status: 'draft',
      category_id: categories[0]?.id || '',
      tags: [],
      featured_image: '',
      allow_indexing: true,
      translations: SUPPORTED_LANGUAGES.reduce((acc, lang) => {
        acc[lang.code] = { title: '', content: '', excerpt: '', seo_title: '', seo_description: '' };
        return acc;
      }, {})
    });
    setSelectedLang('en');
    setView('edit');
  };

  // Edit existing post
  const handleEditPost = async (postId) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/news/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const post = res.data;
      setEditingPost(post);
      
      // Ensure all languages have entries
      const translations = { ...post.translations };
      SUPPORTED_LANGUAGES.forEach(lang => {
        if (!translations[lang.code]) {
          translations[lang.code] = { title: '', content: '', excerpt: '', seo_title: '', seo_description: '' };
        }
      });
      
      setPostForm({
        slug: post.slug || '',
        status: post.status || 'draft',
        category_id: post.category_id || '',
        tags: post.tags || [],
        featured_image: post.featured_image || '',
        allow_indexing: post.allow_indexing !== false,
        translations
      });
      setSelectedLang('en');
      setView('edit');
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to load post'));
    } finally {
      setLoading(false);
    }
  };

  // Save post
  const handleSavePost = async () => {
    if (!postForm.slug) {
      safeToast.error('Please enter a slug');
      return;
    }
    if (!postForm.translations.en?.title) {
      safeToast.error('Please enter an English title');
      return;
    }
    
    setSaving(true);
    try {
      if (editingPost) {
        await axios.put(`${API}/admin/news/${editingPost.id}`, postForm, {
          headers: { Authorization: `Bearer ${token}` }
        });
        safeToast.success('Post updated successfully');
      } else {
        await axios.post(`${API}/admin/news`, postForm, {
          headers: { Authorization: `Bearer ${token}` }
        });
        safeToast.success('Post created successfully');
      }
      setView('list');
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to save post'));
    } finally {
      setSaving(false);
    }
  };

  // Delete post
  const handleDeletePost = async (postId) => {
    try {
      await axios.delete(`${API}/admin/news/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Post deleted');
      loadPosts();
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to delete post'));
    }
  };

  // Update translation field
  const updateTranslation = (field, value) => {
    setPostForm(prev => ({
      ...prev,
      translations: {
        ...prev.translations,
        [selectedLang]: {
          ...prev.translations[selectedLang],
          [field]: value
        }
      }
    }));
  };

  // Auto-generate slug from title
  const handleTitleChange = (value) => {
    updateTranslation('title', value);
    if (selectedLang === 'en' && !editingPost) {
      setPostForm(prev => ({ ...prev, slug: generateSlug(value) }));
    }
  };

  // Add tag
  const handleAddTag = () => {
    if (tagInput.trim() && !postForm.tags.includes(tagInput.trim())) {
      setPostForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  // Remove tag
  const handleRemoveTag = (tag) => {
    setPostForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }));
  };

  // Category management
  const handleNewCategory = () => {
    setEditingCategory(null);
    setCategoryForm({
      slug: '',
      color: '#2563eb',
      translations: SUPPORTED_LANGUAGES.reduce((acc, lang) => {
        acc[lang.code] = { name: '' };
        return acc;
      }, {})
    });
  };

  const handleEditCategory = (category) => {
    setEditingCategory(category);
    const translations = { ...category.translations };
    SUPPORTED_LANGUAGES.forEach(lang => {
      if (!translations[lang.code]) {
        translations[lang.code] = { name: '' };
      }
    });
    setCategoryForm({
      slug: category.slug,
      color: category.color,
      translations
    });
  };

  const handleSaveCategory = async () => {
    if (!categoryForm.slug || !categoryForm.translations.en?.name) {
      safeToast.error('Please enter slug and English name');
      return;
    }
    
    setSaving(true);
    try {
      if (editingCategory) {
        await axios.put(`${API}/admin/news/categories/${editingCategory.id}`, categoryForm, {
          headers: { Authorization: `Bearer ${token}` }
        });
        safeToast.success('Category updated');
      } else {
        await axios.post(`${API}/admin/news/categories`, categoryForm, {
          headers: { Authorization: `Bearer ${token}` }
        });
        safeToast.success('Category created');
      }
      setEditingCategory(null);
      setCategoryForm({ slug: '', color: '#2563eb', translations: {} });
      loadCategories();
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to save category'));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteCategory = async (categoryId) => {
    try {
      await axios.delete(`${API}/admin/news/categories/${categoryId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Category deleted');
      loadCategories();
    } catch (err) {
      safeToast.error(getErrorMessage(err, 'Failed to delete category'));
    }
  };

  // Render posts list
  const renderPostsList = () => (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-2 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search posts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onValueChange={setFilterStatus}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="published">Published</SelectItem>
              <SelectItem value="draft">Draft</SelectItem>
            </SelectContent>
          </Select>
          <Select value={filterCategory} onValueChange={setFilterCategory}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {categories.map(cat => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.translations?.en?.name || cat.slug}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setView('categories')}>
            <Tag className="w-4 h-4 mr-2" />
            Categories
          </Button>
          <Button onClick={handleNewPost}>
            <Plus className="w-4 h-4 mr-2" />
            Add Post
          </Button>
        </div>
      </div>

      {/* Posts Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-12"></TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Date</TableHead>
              <TableHead className="w-24">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin mx-auto" />
                </TableCell>
              </TableRow>
            ) : posts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                  No posts found. Create your first post!
                </TableCell>
              </TableRow>
            ) : (
              posts.map(post => (
                <TableRow key={post.id}>
                  <TableCell>
                    {post.featured_image ? (
                      <img 
                        src={post.featured_image} 
                        alt="" 
                        className="w-10 h-10 rounded object-cover"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded bg-muted flex items-center justify-center">
                        <FileText className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{post.title || 'Untitled'}</p>
                      <p className="text-xs text-muted-foreground">/news/{post.slug}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    {post.category_name && (
                      <Badge 
                        style={{ backgroundColor: post.category_color || '#2563eb' }}
                        className="text-white"
                      >
                        {post.category_name}
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                      {post.status === 'published' ? '✅ Published' : '📝 Draft'}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">
                    {post.created_at ? format(new Date(post.created_at), 'MMM d, yyyy') : '-'}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="icon" variant="ghost" onClick={() => handleEditPost(post.id)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button size="icon" variant="ghost" className="text-destructive">
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Post?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete &quot;{post.title}&quot;. This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeletePost(post.id)}>
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </Card>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage === 1}
            onClick={() => setCurrentPage(p => p - 1)}
          >
            Previous
          </Button>
          <span className="flex items-center px-3 text-sm">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={currentPage >= totalPages}
            onClick={() => setCurrentPage(p => p + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );

  // Render post editor
  const renderPostEditor = () => {
    const currentTrans = postForm.translations[selectedLang] || {};
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setView('list')}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-xl font-semibold">
                {editingPost ? 'Edit Post' : 'New Post'}
              </h2>
              <p className="text-sm text-muted-foreground">
                /news/{postForm.slug || 'your-post-slug'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            {editingPost && (
              <Button variant="outline" asChild>
                <a href={`/news/${postForm.slug}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="w-4 h-4 mr-2" />
                  Preview
                </a>
              </Button>
            )}
            <Button onClick={handleSavePost} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Language Tabs */}
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2">
                    <Globe className="w-5 h-5" />
                    Content
                  </CardTitle>
                  <div className="flex gap-1 flex-wrap">
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <Button
                        key={lang.code}
                        size="sm"
                        variant={selectedLang === lang.code ? 'default' : 'outline'}
                        onClick={() => setSelectedLang(lang.code)}
                        className="text-xs px-2"
                      >
                        {lang.flag} {lang.code.toUpperCase()}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Title *</Label>
                  <Input
                    value={currentTrans.title || ''}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Enter title..."
                  />
                </div>
                
                <div>
                  <Label>Content *</Label>
                  <Textarea
                    value={currentTrans.content || ''}
                    onChange={(e) => updateTranslation('content', e.target.value)}
                    placeholder="Write your content here... (HTML supported)"
                    rows={12}
                    className="font-mono text-sm"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    HTML tags are supported for formatting
                  </p>
                </div>
                
                <div>
                  <Label>Excerpt</Label>
                  <Textarea
                    value={currentTrans.excerpt || ''}
                    onChange={(e) => updateTranslation('excerpt', e.target.value)}
                    placeholder="Brief summary for listing pages..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>

            {/* SEO Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="w-5 h-5" />
                  SEO Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Allow Search Engine Indexing</Label>
                  <Switch
                    checked={postForm.allow_indexing}
                    onCheckedChange={(v) => setPostForm(prev => ({ ...prev, allow_indexing: v }))}
                  />
                </div>
                
                <div>
                  <Label>SEO Title</Label>
                  <Input
                    value={currentTrans.seo_title || ''}
                    onChange={(e) => updateTranslation('seo_title', e.target.value)}
                    placeholder="Custom title for search engines..."
                  />
                </div>
                
                <div>
                  <Label>SEO Description</Label>
                  <Textarea
                    value={currentTrans.seo_description || ''}
                    onChange={(e) => updateTranslation('seo_description', e.target.value)}
                    placeholder="Meta description for search engines..."
                    rows={3}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Publish Settings */}
            <Card>
              <CardHeader>
                <CardTitle>Publish</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Status</Label>
                  <Select
                    value={postForm.status}
                    onValueChange={(v) => setPostForm(prev => ({ ...prev, status: v }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="draft">📝 Draft</SelectItem>
                      <SelectItem value="published">✅ Published</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Slug *</Label>
                  <Input
                    value={postForm.slug}
                    onChange={(e) => setPostForm(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                    placeholder="post-url-slug"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Category */}
            <Card>
              <CardHeader>
                <CardTitle>Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={postForm.category_id}
                  onValueChange={(v) => setPostForm(prev => ({ ...prev, category_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select category..." />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map(cat => (
                      <SelectItem key={cat.id} value={cat.id}>
                        <div className="flex items-center gap-2">
                          <div 
                            className="w-3 h-3 rounded-full" 
                            style={{ backgroundColor: cat.color }}
                          />
                          {cat.translations?.en?.name || cat.slug}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            {/* Tags */}
            <Card>
              <CardHeader>
                <CardTitle>Tags</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  <Input
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    placeholder="Add tag..."
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  />
                  <Button size="icon" onClick={handleAddTag}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {postForm.tags.map(tag => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)}>
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Featured Image */}
            <Card>
              <CardHeader>
                <CardTitle>Featured Image</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {postForm.featured_image ? (
                  <div className="relative">
                    <img
                      src={postForm.featured_image}
                      alt="Featured"
                      className="w-full aspect-video object-cover rounded-lg"
                    />
                    <Button
                      size="icon"
                      variant="destructive"
                      className="absolute top-2 right-2"
                      onClick={() => setPostForm(prev => ({ ...prev, featured_image: '' }))}
                    >
                      <X className="w-4 h-4" />
                    </Button>
                  </div>
                ) : (
                  <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-muted-foreground" />
                  </div>
                )}
                <div className="space-y-2">
                  <Input
                    value={postForm.featured_image}
                    onChange={(e) => setPostForm(prev => ({ ...prev, featured_image: e.target.value }))}
                    placeholder="Image URL..."
                  />
                  {onMediaSelect && (
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => onMediaSelect((url) => setPostForm(prev => ({ ...prev, featured_image: url })))}
                    >
                      <ImageIcon className="w-4 h-4 mr-2" />
                      Browse Media Library
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // Render categories management
  const renderCategories = () => (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => setView('list')}>
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <h2 className="text-xl font-semibold">Manage Categories</h2>
        </div>
        <Button onClick={handleNewCategory}>
          <Plus className="w-4 h-4 mr-2" />
          Add Category
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Categories List */}
        <Card>
          <CardHeader>
            <CardTitle>Categories</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {categories.map(cat => (
                <div
                  key={cat.id}
                  className={`p-3 rounded-lg border flex items-center justify-between cursor-pointer hover:bg-muted/50 ${
                    editingCategory?.id === cat.id ? 'border-primary bg-primary/5' : ''
                  }`}
                  onClick={() => handleEditCategory(cat)}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <div>
                      <p className="font-medium">{cat.translations?.en?.name || cat.slug}</p>
                      <p className="text-xs text-muted-foreground">{cat.post_count} posts</p>
                    </div>
                  </div>
                  <Badge variant="outline">{cat.slug}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Category Editor */}
        {(editingCategory || categoryForm.translations.en) && (
          <Card>
            <CardHeader>
              <CardTitle>{editingCategory ? 'Edit Category' : 'New Category'}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Slug *</Label>
                <Input
                  value={categoryForm.slug}
                  onChange={(e) => setCategoryForm(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                  placeholder="category-slug"
                />
              </div>
              
              <div>
                <Label>Badge Color</Label>
                <div className="flex gap-2 items-center">
                  <input
                    type="color"
                    value={categoryForm.color}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, color: e.target.value }))}
                    className="w-10 h-10 rounded cursor-pointer"
                  />
                  <Input
                    value={categoryForm.color}
                    onChange={(e) => setCategoryForm(prev => ({ ...prev, color: e.target.value }))}
                    className="flex-1"
                  />
                </div>
              </div>
              
              <Separator />
              
              <div>
                <Label className="mb-2 block">Category Names (per language)</Label>
                <ScrollArea className="h-64">
                  <div className="space-y-2 pr-4">
                    {SUPPORTED_LANGUAGES.map(lang => (
                      <div key={lang.code} className="flex items-center gap-2">
                        <span className="w-8 text-center">{lang.flag}</span>
                        <Input
                          value={categoryForm.translations[lang.code]?.name || ''}
                          onChange={(e) => setCategoryForm(prev => ({
                            ...prev,
                            translations: {
                              ...prev.translations,
                              [lang.code]: { name: e.target.value }
                            }
                          }))}
                          placeholder={`${lang.name} name...`}
                        />
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </div>
              
              <div className="flex gap-2">
                <Button onClick={handleSaveCategory} disabled={saving} className="flex-1">
                  {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  Save
                </Button>
                {editingCategory && (
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={editingCategory.post_count > 0}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Category?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete this category. Posts must be reassigned first.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDeleteCategory(editingCategory.id)}>
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                )}
                <Button 
                  variant="outline"
                  onClick={() => {
                    setEditingCategory(null);
                    setCategoryForm({ slug: '', color: '#2563eb', translations: {} });
                  }}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );

  // Main render
  return (
    <div className="space-y-6" data-testid="news-management">
      {view === 'list' && renderPostsList()}
      {view === 'edit' && renderPostEditor()}
      {view === 'categories' && renderCategories()}
    </div>
  );
};

export default NewsManagement;
