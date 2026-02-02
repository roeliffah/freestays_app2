/**
 * AI Blog Management Component for Admin Dashboard
 * Handles AI-powered blog generation and management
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";

// Icons
import { 
  Bot, Settings, Play, Plus, Edit, Trash2, Save, Eye, Loader2, X, 
  FileText, Clock, Sparkles, ChevronLeft, Image as ImageIcon, Globe,
  Share2, Facebook, Twitter, Linkedin, Instagram
} from "lucide-react";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Social media links (Freestays official accounts)
const SOCIAL_LINKS = {
  facebook: 'https://facebook.com/freestays',
  instagram: 'https://instagram.com/freestays',
  linkedin: 'https://www.linkedin.com/in/freestays-nederland-60a999237/',
  twitter: 'https://x.com/FreestaysN'
};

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

// Blog categories
const BLOG_CATEGORIES = [
  { slug: "beach-destinations", name: "Beach Destinations", color: "#0891b2" },
  { slug: "city-travel", name: "City Travel", color: "#7c3aed" },
  { slug: "budget-travel", name: "Budget Travel", color: "#16a34a" },
  { slug: "family-vacations", name: "Family Vacations", color: "#ea580c" },
  { slug: "hotel-tips", name: "Hotel Tips", color: "#2563eb" },
  { slug: "travel-guides", name: "Travel Guides", color: "#ca8a04" },
  { slug: "luxury-travel", name: "Luxury Travel", color: "#be185d" },
  { slug: "adventure", name: "Adventure", color: "#059669" }
];

// Safe toast wrapper
const safeToast = {
  error: (msg) => toast.error(typeof msg === 'string' ? msg : 'An error occurred'),
  success: (msg) => toast.success(typeof msg === 'string' ? msg : 'Success'),
};

const AIBlogManagement = ({ token, onMediaSelect }) => {
  // State
  const [view, setView] = useState('settings'); // 'settings', 'posts', 'edit'
  const [settings, setSettings] = useState({
    enabled: false,
    schedule_time: "08:00",
    topics: [],
    default_category: "travel-guides",
    add_logo: true,
    max_tokens: 900
  });
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  
  // New topic input
  const [newTopic, setNewTopic] = useState('');
  
  // Editor state
  const [editingPost, setEditingPost] = useState(null);
  const [selectedLang, setSelectedLang] = useState('en');
  const [postForm, setPostForm] = useState({
    slug: '',
    status: 'draft',
    category: 'travel-guides',
    tags: [],
    featured_image: '',
    add_logo: true,
    translations: {}
  });
  const [tagInput, setTagInput] = useState('');
  
  // Share modal state
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [sharePost, setSharePost] = useState(null);
  const [sharing, setSharing] = useState({});

  // Handle share to socials
  const handleShareToSocials = (post) => {
    setSharePost(post);
    setShareModalOpen(true);
  };

  // Share to a specific platform
  const shareToSocialPlatform = (platform) => {
    if (!sharePost) return;
    
    const baseUrl = window.location.origin;
    const postUrl = `${baseUrl}/blog/${sharePost.slug}`;
    const title = sharePost.title || '';
    const excerpt = sharePost.excerpt || 'Check out this travel article from Freestays!';
    
    let shareUrl = '';
    
    switch (platform) {
      case 'facebook':
        // Facebook sharer - opens compose window
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(postUrl)}&quote=${encodeURIComponent(title)}`;
        break;
      case 'twitter':
        // X/Twitter intent
        shareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(postUrl)}&text=${encodeURIComponent(title)}&via=FreestaysN`;
        break;
      case 'linkedin':
        // LinkedIn share
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(postUrl)}`;
        break;
      case 'instagram':
        // Instagram doesn't have direct share API, open to copy link
        navigator.clipboard.writeText(`${title}\n\n${excerpt}\n\nRead more: ${postUrl}\n\n#Freestays #Travel #Hotels`);
        safeToast.success('Caption copied! Now paste it on Instagram');
        return;
      default:
        return;
    }
    
    setSharing(prev => ({ ...prev, [platform]: true }));
    window.open(shareUrl, '_blank', 'width=600,height=500');
    
    setTimeout(() => {
      setSharing(prev => ({ ...prev, [platform]: false }));
      safeToast.success(`Opened ${platform} share window`);
    }, 1000);
  };

  // Load settings
  const loadSettings = useCallback(async () => {
    try {
      const res = await axios.get(`${API}/admin/blog/settings`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSettings(res.data);
    } catch (err) {
      console.error('Failed to load settings:', err);
    }
  }, [token]);

  // Load posts
  const loadPosts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/blog?limit=50`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPosts(res.data.posts || []);
    } catch (err) {
      safeToast.error('Failed to load posts');
    } finally {
      setLoading(false);
    }
  }, [token]);

  // Initial load
  useEffect(() => {
    loadSettings();
    loadPosts();
  }, [loadSettings, loadPosts]);

  // Save settings
  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/blog/settings`, settings, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Settings saved');
    } catch (err) {
      safeToast.error('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  // Generate now
  const handleGenerateNow = async (topic = null) => {
    setGenerating(true);
    try {
      const res = await axios.post(
        `${API}/admin/blog/generate`,
        topic ? { topic } : {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      safeToast.success(`Generated: ${res.data.title}`);
      loadPosts();
    } catch (err) {
      const detail = err.response?.data?.detail || 'Generation failed';
      safeToast.error(detail);
    } finally {
      setGenerating(false);
    }
  };

  // Add topic
  const handleAddTopic = () => {
    if (newTopic.trim() && !settings.topics.includes(newTopic.trim())) {
      setSettings(prev => ({
        ...prev,
        topics: [...prev.topics, newTopic.trim()]
      }));
      setNewTopic('');
    }
  };

  // Remove topic
  const handleRemoveTopic = (topic) => {
    setSettings(prev => ({
      ...prev,
      topics: prev.topics.filter(t => t !== topic)
    }));
  };

  // Edit post
  const handleEditPost = async (postId) => {
    setLoading(true);
    try {
      const res = await axios.get(`${API}/admin/blog/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const post = res.data;
      setEditingPost(post);
      
      // Ensure all languages have entries
      const translations = { ...post.translations };
      SUPPORTED_LANGUAGES.forEach(lang => {
        if (!translations[lang.code]) {
          translations[lang.code] = { title: '', content: '', excerpt: '' };
        }
      });
      
      setPostForm({
        slug: post.slug || '',
        status: post.status || 'draft',
        category: post.category || 'travel-guides',
        tags: post.tags || [],
        featured_image: post.featured_image || '',
        add_logo: post.add_logo !== false,
        translations
      });
      setSelectedLang('en');
      setView('edit');
    } catch (err) {
      safeToast.error('Failed to load post');
    } finally {
      setLoading(false);
    }
  };

  // Save post
  const handleSavePost = async () => {
    if (!postForm.slug || !postForm.translations.en?.title) {
      safeToast.error('Please enter slug and English title');
      return;
    }
    
    setSaving(true);
    try {
      await axios.put(`${API}/admin/blog/${editingPost.id}`, postForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Post saved');
      loadPosts();
      setView('posts');
    } catch (err) {
      safeToast.error('Failed to save post');
    } finally {
      setSaving(false);
    }
  };

  // Publish post
  const handlePublishPost = async () => {
    setSaving(true);
    try {
      await axios.put(`${API}/admin/blog/${editingPost.id}`, {
        ...postForm,
        status: 'published'
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Post published!');
      loadPosts();
      setView('posts');
    } catch (err) {
      safeToast.error('Failed to publish');
    } finally {
      setSaving(false);
    }
  };

  // Delete post
  const handleDeletePost = async (postId) => {
    try {
      await axios.delete(`${API}/admin/blog/${postId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      safeToast.success('Post deleted');
      loadPosts();
    } catch (err) {
      safeToast.error('Failed to delete');
    }
  };

  // Update translation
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

  // Add tag
  const handleAddTag = () => {
    if (tagInput.trim() && !postForm.tags.includes(tagInput.trim())) {
      setPostForm(prev => ({ ...prev, tags: [...prev.tags, tagInput.trim()] }));
      setTagInput('');
    }
  };

  // Generate slug from title
  const generateSlug = (title) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .substring(0, 60);
  };

  // Render settings view
  const renderSettings = () => (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            AI Blog Generator Settings
          </CardTitle>
          <CardDescription>
            Configure automatic blog generation. Posts are created as drafts for your review.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Enable/Disable */}
          <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-lg">
            <div>
              <Label className="text-base font-semibold">Auto-Generate Blogs</Label>
              <p className="text-sm text-muted-foreground">
                Generate a new blog post daily at the scheduled time
              </p>
            </div>
            <Switch
              checked={settings.enabled}
              onCheckedChange={(v) => setSettings(prev => ({ ...prev, enabled: v }))}
            />
          </div>

          {/* Schedule Time */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Schedule Time</Label>
              <Input
                type="time"
                value={settings.schedule_time}
                onChange={(e) => setSettings(prev => ({ ...prev, schedule_time: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground mt-1">Daily generation time (server timezone)</p>
            </div>
            <div>
              <Label>Max Tokens per Blog</Label>
              <Input
                type="number"
                value={settings.max_tokens}
                onChange={(e) => setSettings(prev => ({ ...prev, max_tokens: parseInt(e.target.value) || 900 }))}
                min={300}
                max={2000}
              />
              <p className="text-xs text-muted-foreground mt-1">~600-700 words at 900 tokens</p>
            </div>
          </div>

          {/* Default Category */}
          <div>
            <Label>Default Category</Label>
            <Select
              value={settings.default_category}
              onValueChange={(v) => setSettings(prev => ({ ...prev, default_category: v }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {BLOG_CATEGORIES.map(cat => (
                  <SelectItem key={cat.slug} value={cat.slug}>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                      {cat.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Add Logo */}
          <div className="flex items-center justify-between">
            <div>
              <Label>Add Freestays Logo</Label>
              <p className="text-sm text-muted-foreground">Display logo watermark on blog posts</p>
            </div>
            <Switch
              checked={settings.add_logo}
              onCheckedChange={(v) => setSettings(prev => ({ ...prev, add_logo: v }))}
            />
          </div>

          <Separator />

          {/* Topics */}
          <div>
            <Label className="mb-2 block">Blog Topics (AI rotates through these)</Label>
            <div className="space-y-2 mb-3">
              {settings.topics?.map((topic, idx) => (
                <div key={idx} className="flex items-center gap-2 p-2 bg-secondary/30 rounded">
                  <span className="flex-1">{topic}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={() => handleRemoveTopic(topic)}
                  >
                    <X className="w-4 h-4" />
                  </Button>
                </div>
              ))}
              {(!settings.topics || settings.topics.length === 0) && (
                <p className="text-sm text-muted-foreground">No topics configured. Add topics for AI to write about.</p>
              )}
            </div>
            <div className="flex gap-2">
              <Input
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Add a topic (e.g., 'Beach vacation tips')"
                onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTopic())}
              />
              <Button onClick={handleAddTopic}>
                <Plus className="w-4 h-4 mr-1" /> Add
              </Button>
            </div>
          </div>

          <Separator />

          {/* Actions */}
          <div className="flex gap-3">
            <Button onClick={handleSaveSettings} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Settings
            </Button>
            <Button 
              variant="secondary" 
              onClick={() => handleGenerateNow()}
              disabled={generating || !settings.topics?.length}
            >
              {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
              Generate Now
            </Button>
          </div>

          {/* Stats */}
          {settings.last_generated && (
            <div className="p-3 bg-muted rounded-lg text-sm">
              <p><strong>Last generated:</strong> {format(new Date(settings.last_generated), 'PPp')}</p>
              <p><strong>Total generated:</strong> {settings.generation_count || 0} posts</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );

  // Render posts list
  const renderPosts = () => {
    const drafts = posts.filter(p => p.status === 'draft');
    const published = posts.filter(p => p.status === 'published');

    return (
      <div className="space-y-6">
        {/* Drafts Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              Draft Posts ({drafts.length})
            </CardTitle>
            <CardDescription>
              AI-generated posts awaiting your review and editing
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : drafts.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Bot className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No draft posts yet.</p>
                <p className="text-sm">Generate your first AI blog post!</p>
                <Button 
                  className="mt-4"
                  onClick={() => handleGenerateNow()}
                  disabled={generating}
                >
                  {generating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}
                  Generate Now
                </Button>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Topic</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="w-24">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {drafts.map(post => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium">{post.title}</TableCell>
                      <TableCell>
                        <Badge style={{ backgroundColor: post.category_color }} className="text-white">
                          {post.category_name}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {post.ai_topic || '-'}
                      </TableCell>
                      <TableCell className="text-sm">
                        {post.created_at ? format(new Date(post.created_at), 'MMM d, HH:mm') : '-'}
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
                                <AlertDialogTitle>Delete Draft?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete this draft post.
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
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Published Section */}
        <Card>
          <CardHeader>
            <CardTitle>Published Posts ({published.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {published.length === 0 ? (
              <p className="text-center py-4 text-muted-foreground">No published posts yet</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Title</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Published</TableHead>
                    <TableHead className="w-40">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {published.map(post => (
                    <TableRow key={post.id}>
                      <TableCell className="font-medium">{post.title}</TableCell>
                      <TableCell>
                        <Badge style={{ backgroundColor: post.category_color }} className="text-white">
                          {post.category_name}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-sm">
                        {post.updated_at ? format(new Date(post.updated_at), 'MMM d, yyyy') : '-'}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="icon" variant="ghost" onClick={() => handleEditPost(post.id)} title="Edit">
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button size="icon" variant="ghost" asChild title="View">
                            <a href={`/blog/${post.slug}`} target="_blank" rel="noopener noreferrer">
                              <Eye className="w-4 h-4" />
                            </a>
                          </Button>
                          <Button 
                            size="icon" 
                            variant="ghost" 
                            onClick={() => handleShareToSocials(post)}
                            title="Share to Socials"
                            className="text-primary hover:text-primary hover:bg-primary/10"
                          >
                            <Share2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    );
  };

  // Render post editor
  const renderEditor = () => {
    const currentTrans = postForm.translations[selectedLang] || {};
    
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" onClick={() => setView('posts')}>
              <ChevronLeft className="w-5 h-5" />
            </Button>
            <div>
              <h2 className="text-xl font-semibold">Edit Blog Post</h2>
              <p className="text-sm text-muted-foreground">/blog/{postForm.slug}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleSavePost} disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              Save Draft
            </Button>
            <Button onClick={handlePublishPost} disabled={saving}>
              <Sparkles className="w-4 h-4 mr-2" />
              Publish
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
                    onChange={(e) => {
                      updateTranslation('title', e.target.value);
                      if (selectedLang === 'en' && !editingPost?.slug) {
                        setPostForm(prev => ({ ...prev, slug: generateSlug(e.target.value) }));
                      }
                    }}
                    placeholder="Enter title..."
                  />
                </div>
                
                <div>
                  <Label>Content *</Label>
                  <Textarea
                    value={currentTrans.content || ''}
                    onChange={(e) => updateTranslation('content', e.target.value)}
                    placeholder="Blog content (HTML supported)..."
                    rows={15}
                    className="font-mono text-sm"
                  />
                </div>
                
                <div>
                  <Label>Excerpt</Label>
                  <Textarea
                    value={currentTrans.excerpt || ''}
                    onChange={(e) => updateTranslation('excerpt', e.target.value)}
                    placeholder="Brief summary..."
                    rows={2}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status */}
            <Card>
              <CardHeader>
                <CardTitle>Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label>Slug *</Label>
                  <Input
                    value={postForm.slug}
                    onChange={(e) => setPostForm(prev => ({ ...prev, slug: generateSlug(e.target.value) }))}
                  />
                </div>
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
              </CardContent>
            </Card>

            {/* Category */}
            <Card>
              <CardHeader>
                <CardTitle>Category</CardTitle>
              </CardHeader>
              <CardContent>
                <Select
                  value={postForm.category}
                  onValueChange={(v) => setPostForm(prev => ({ ...prev, category: v }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {BLOG_CATEGORIES.map(cat => (
                      <SelectItem key={cat.slug} value={cat.slug}>
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                          {cat.name}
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
                      <button onClick={() => setPostForm(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))}>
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
              </CardContent>
            </Card>

            {/* Logo Option */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <Label>Show Freestays Logo</Label>
                  <Switch
                    checked={postForm.add_logo}
                    onCheckedChange={(v) => setPostForm(prev => ({ ...prev, add_logo: v }))}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  // Main render
  return (
    <div className="space-y-6" data-testid="ai-blog-management">
      {/* Tab Navigation */}
      {view !== 'edit' && (
        <div className="flex gap-2 border-b pb-4">
          <Button
            variant={view === 'settings' ? 'default' : 'ghost'}
            onClick={() => setView('settings')}
          >
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </Button>
          <Button
            variant={view === 'posts' ? 'default' : 'ghost'}
            onClick={() => setView('posts')}
          >
            <FileText className="w-4 h-4 mr-2" />
            Posts ({posts.length})
          </Button>
        </div>
      )}

      {view === 'settings' && renderSettings()}
      {view === 'posts' && renderPosts()}
      {view === 'edit' && renderEditor()}

      {/* Share to Socials Modal */}
      <Dialog open={shareModalOpen} onOpenChange={setShareModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" />
              Share to Social Media
            </DialogTitle>
            <DialogDescription>
              Share this blog post to Freestays social accounts
            </DialogDescription>
          </DialogHeader>
          
          {sharePost && (
            <div className="space-y-4">
              {/* Post Preview */}
              <Card className="p-4 bg-secondary/30">
                <h4 className="font-semibold line-clamp-2">{sharePost.title}</h4>
                <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{sharePost.excerpt}</p>
                <p className="text-xs text-primary mt-2">/blog/{sharePost.slug}</p>
              </Card>

              {/* Social Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  variant="outline" 
                  className="h-16 flex-col gap-1 hover:bg-blue-50 hover:border-blue-300"
                  onClick={() => shareToSocialPlatform('facebook')}
                  disabled={sharing.facebook}
                >
                  <Facebook className="w-6 h-6 text-blue-600" />
                  <span className="text-xs">Facebook</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col gap-1 hover:bg-slate-50 hover:border-slate-400"
                  onClick={() => shareToSocialPlatform('twitter')}
                  disabled={sharing.twitter}
                >
                  <Twitter className="w-6 h-6" />
                  <span className="text-xs">X (Twitter)</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col gap-1 hover:bg-blue-50 hover:border-blue-400"
                  onClick={() => shareToSocialPlatform('linkedin')}
                  disabled={sharing.linkedin}
                >
                  <Linkedin className="w-6 h-6 text-blue-700" />
                  <span className="text-xs">LinkedIn</span>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-16 flex-col gap-1 hover:bg-pink-50 hover:border-pink-300"
                  onClick={() => shareToSocialPlatform('instagram')}
                  disabled={sharing.instagram}
                >
                  <Instagram className="w-6 h-6 text-pink-600" />
                  <span className="text-xs">Instagram</span>
                </Button>
              </div>

              {/* Social Account Links */}
              <div className="pt-2 border-t">
                <p className="text-xs text-muted-foreground mb-2">Freestays Social Accounts:</p>
                <div className="flex flex-wrap gap-2 text-xs">
                  <a href={SOCIAL_LINKS.facebook} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">Facebook</a>
                  <span>•</span>
                  <a href={SOCIAL_LINKS.instagram} target="_blank" rel="noopener noreferrer" className="text-pink-600 hover:underline">Instagram</a>
                  <span>•</span>
                  <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="text-blue-700 hover:underline">LinkedIn</a>
                  <span>•</span>
                  <a href={SOCIAL_LINKS.twitter} target="_blank" rel="noopener noreferrer" className="hover:underline">X</a>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setShareModalOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AIBlogManagement;
