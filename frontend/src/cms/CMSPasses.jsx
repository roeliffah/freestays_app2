// CMS Passes Page
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useCMS } from './CMSContext';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Badge } from '../components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { 
  Search, ChevronLeft, ChevronRight, Ticket, Calendar, 
  CheckCircle, XCircle, Clock, Eye, RefreshCw, Plus, Minus
} from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const CMSPasses = () => {
  const { getAuthHeaders, hasRole } = useCMS();
  const [passes, setPasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState('');
  const [passTypeFilter, setPassTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [extendDialog, setExtendDialog] = useState({ open: false, userId: null, userName: '' });
  const [extendDays, setExtendDays] = useState(30);
  const [extendReason, setExtendReason] = useState('');

  const fetchPasses = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      params.append('page', page);
      params.append('limit', 20);
      if (search) params.append('search', search);
      if (passTypeFilter) params.append('pass_type', passTypeFilter);
      if (statusFilter) params.append('status', statusFilter);

      const res = await axios.get(`${API}/cms/passes?${params.toString()}`, { 
        headers: getAuthHeaders() 
      });
      setPasses(res.data.passes);
      setTotalPages(res.data.pages);
      setTotal(res.data.total);
    } catch (err) {
      toast.error('Failed to load passes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPasses();
  }, [page, passTypeFilter, statusFilter]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(1);
    fetchPasses();
  };

  const handleActivate = async (userId, passType) => {
    try {
      await axios.post(
        `${API}/cms/passes/${userId}/activate?pass_type=${passType}&days=365`, 
        {}, 
        { headers: getAuthHeaders() }
      );
      toast.success('Pass activated');
      fetchPasses();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Activation failed');
    }
  };

  const handleDeactivate = async (userId) => {
    const reason = prompt('Enter deactivation reason:');
    if (!reason) return;

    try {
      await axios.post(
        `${API}/cms/passes/${userId}/deactivate?reason=${encodeURIComponent(reason)}`, 
        {}, 
        { headers: getAuthHeaders() }
      );
      toast.success('Pass deactivated');
      fetchPasses();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Deactivation failed');
    }
  };

  const handleExtend = async () => {
    if (!extendReason.trim()) {
      toast.error('Please provide a reason');
      return;
    }
    try {
      await axios.post(
        `${API}/cms/passes/${extendDialog.userId}/extend`, 
        { days: extendDays, reason: extendReason },
        { headers: getAuthHeaders() }
      );
      toast.success(`Pass extended by ${extendDays} days`);
      setExtendDialog({ open: false, userId: null, userName: '' });
      setExtendDays(30);
      setExtendReason('');
      fetchPasses();
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Extension failed');
    }
  };

  const formatDate = (date) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleDateString();
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500/20 text-green-400"><CheckCircle className="w-3 h-3 mr-1" />Active</Badge>;
      case 'expired':
        return <Badge variant="destructive"><XCircle className="w-3 h-3 mr-1" />Expired</Badge>;
      case 'no_expiry':
        return <Badge className="bg-blue-500/20 text-blue-400"><CheckCircle className="w-3 h-3 mr-1" />One-Time</Badge>;
      default:
        return <Badge variant="secondary"><Clock className="w-3 h-3 mr-1" />{status || 'Unknown'}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Passes</h1>
          <p className="text-slate-400">{total} total passes</p>
        </div>
        <Button variant="outline" onClick={fetchPasses} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-4">
          <form onSubmit={handleSearch} className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[200px]">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <Input
                  placeholder="Search by email or pass code..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 bg-slate-900 border-slate-600"
                />
              </div>
            </div>
            <Select value={passTypeFilter || "all"} onValueChange={(v) => setPassTypeFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-40 bg-slate-900 border-slate-600">
                <SelectValue placeholder="Pass Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="one_time">One-Time</SelectItem>
                <SelectItem value="annual">Annual</SelectItem>
              </SelectContent>
            </Select>
            <Select value={statusFilter || "all"} onValueChange={(v) => setStatusFilter(v === "all" ? "" : v)}>
              <SelectTrigger className="w-40 bg-slate-900 border-slate-600">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="expired">Expired</SelectItem>
              </SelectContent>
            </Select>
            <Button type="submit">Search</Button>
          </form>
        </CardContent>
      </Card>

      {/* Passes Table */}
      <Card className="bg-slate-800 border-slate-700">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="border-b border-slate-700 bg-slate-900/50">
                <tr>
                  <th className="text-left p-4 text-slate-400 font-medium">User</th>
                  <th className="text-left p-4 text-slate-400 font-medium">Pass Type</th>
                  <th className="text-left p-4 text-slate-400 font-medium">Status</th>
                  <th className="text-left p-4 text-slate-400 font-medium">Activated</th>
                  <th className="text-left p-4 text-slate-400 font-medium">Expires</th>
                  <th className="text-right p-4 text-slate-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto" />
                    </td>
                  </tr>
                ) : passes.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400">
                      No passes found
                    </td>
                  </tr>
                ) : (
                  passes.map((pass) => (
                    <tr key={pass.user_id} className="border-b border-slate-700/50 hover:bg-slate-700/30">
                      <td className="p-4">
                        <div>
                          <p className="font-medium">{pass.first_name} {pass.last_name}</p>
                          <p className="text-sm text-slate-400">{pass.email}</p>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge variant={pass.pass_type === 'annual' ? 'default' : 'secondary'}>
                          <Ticket className="w-3 h-3 mr-1" />
                          {pass.pass_type}
                        </Badge>
                      </td>
                      <td className="p-4">
                        {getStatusBadge(pass.pass_status)}
                      </td>
                      <td className="p-4 text-slate-400">
                        {formatDate(pass.pass_activated_at)}
                      </td>
                      <td className="p-4 text-slate-400">
                        {formatDate(pass.pass_expiry)}
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/cms/users/${pass.user_id}`}>
                            <Button variant="ghost" size="sm">
                              <Eye className="w-4 h-4" />
                            </Button>
                          </Link>
                          {hasRole('super_admin', 'support') && (
                            <>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setExtendDialog({ 
                                  open: true, 
                                  userId: pass.user_id, 
                                  userName: `${pass.first_name} ${pass.last_name}` 
                                })}
                                disabled={pass.pass_status !== 'active'}
                              >
                                <Plus className="w-4 h-4 text-green-400" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDeactivate(pass.user_id)}
                              >
                                <Minus className="w-4 h-4 text-red-400" />
                              </Button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 border-t border-slate-700">
              <p className="text-sm text-slate-400">Page {page} of {totalPages}</p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Extend Dialog */}
      <Dialog open={extendDialog.open} onOpenChange={(open) => setExtendDialog({ ...extendDialog, open })}>
        <DialogContent className="bg-white border-gray-200 text-gray-900">
          <DialogHeader>
            <DialogTitle>Extend Pass for {extendDialog.userName}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Days to Extend</Label>
              <Input
                type="number"
                value={extendDays}
                onChange={(e) => setExtendDays(parseInt(e.target.value) || 0)}
                min={1}
                max={365}
                className="bg-slate-900 border-slate-600"
              />
            </div>
            <div className="space-y-2">
              <Label>Reason</Label>
              <Textarea
                value={extendReason}
                onChange={(e) => setExtendReason(e.target.value)}
                placeholder="Enter reason for extension..."
                className="bg-slate-900 border-slate-600"
              />
            </div>
            <Button onClick={handleExtend} className="w-full">
              Extend Pass
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CMSPasses;
