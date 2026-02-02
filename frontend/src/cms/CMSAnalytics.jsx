// CMS Advanced Analytics Dashboard
import React, { useState, useEffect } from 'react';
import { useCMS } from './CMSContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart3, TrendingUp, TrendingDown, Users, CreditCard, Ticket, ArrowRight } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

const CMSAnalytics = () => {
  const { token } = useCMS();
  const [period, setPeriod] = useState('daily');
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);
  const [revenueData, setRevenueData] = useState(null);
  const [userGrowth, setUserGrowth] = useState(null);
  const [passPerformance, setPassPerformance] = useState(null);
  const [bookingFunnel, setBookingFunnel] = useState(null);

  useEffect(() => {
    fetchAllAnalytics();
  }, [period, days]);

  const fetchAllAnalytics = async () => {
    setLoading(true);
    try {
      const [revRes, userRes, passRes, funnelRes] = await Promise.all([
        fetch(`${API}/cms/analytics/revenue-trend?period=${period}&days=${days}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/cms/analytics/user-growth?period=${period}&days=${days}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/cms/analytics/pass-performance?days=${days}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/cms/analytics/booking-funnel?days=${days}`, { headers: { Authorization: `Bearer ${token}` } })
      ]);

      if (revRes.ok) setRevenueData(await revRes.json());
      if (userRes.ok) setUserGrowth(await userRes.json());
      if (passRes.ok) setPassPerformance(await passRes.json());
      if (funnelRes.ok) setBookingFunnel(await funnelRes.json());
    } catch (error) {
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ title, value, change, icon: Icon, positive }) => (
    <Card className="bg-slate-800 border-slate-700">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-slate-400">{title}</p>
            <p className="text-2xl font-bold text-white">{value}</p>
            {change !== undefined && (
              <p className={`text-sm flex items-center gap-1 ${positive ? 'text-green-400' : 'text-red-400'}`}>
                {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                {change}%
              </p>
            )}
          </div>
          <Icon className="h-8 w-8 text-slate-500" />
        </div>
      </CardContent>
    </Card>
  );

  if (loading && !revenueData) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="cms-analytics">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-6 w-6" /> Advanced Analytics
          </h1>
          <p className="text-slate-400">Deep insights into your business metrics</p>
        </div>
        <div className="flex gap-4">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32 bg-slate-800 border-slate-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">Daily</SelectItem>
              <SelectItem value="weekly">Weekly</SelectItem>
              <SelectItem value="monthly">Monthly</SelectItem>
            </SelectContent>
          </Select>
          <Select value={days.toString()} onValueChange={(v) => setDays(parseInt(v))}>
            <SelectTrigger className="w-32 bg-slate-800 border-slate-600">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">7 Days</SelectItem>
              <SelectItem value="30">30 Days</SelectItem>
              <SelectItem value="90">90 Days</SelectItem>
              <SelectItem value="365">1 Year</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatCard 
          title="Total Revenue" 
          value={`€${revenueData?.current_total?.toLocaleString() || 0}`}
          change={revenueData?.growth_percentage}
          icon={CreditCard}
          positive={revenueData?.growth_percentage >= 0}
        />
        <StatCard 
          title="New Users" 
          value={userGrowth?.total_new_users || 0}
          icon={Users}
        />
        <StatCard 
          title="Active Passes" 
          value={passPerformance?.active_passes || 0}
          icon={Ticket}
        />
        <StatCard 
          title="Conversion Rate" 
          value={`${userGrowth?.conversion_rate || 0}%`}
          icon={TrendingUp}
        />
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="bg-slate-800">
          <TabsTrigger value="revenue">Revenue Trend</TabsTrigger>
          <TabsTrigger value="users">User Growth</TabsTrigger>
          <TabsTrigger value="passes">Pass Performance</TabsTrigger>
          <TabsTrigger value="funnel">Booking Funnel</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Revenue Trend</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={revenueData?.data_points || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {revenueData?.insights && (
                <div className="mt-4 p-4 bg-slate-900 rounded-lg">
                  <h4 className="text-sm font-semibold text-white mb-2">Insights</h4>
                  <ul className="text-sm text-slate-400 space-y-1">
                    {revenueData.insights.map((insight, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <ArrowRight className="h-3 w-3 text-blue-400" />
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">User Growth & Conversion</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={userGrowth?.data_points || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #475569' }}
                      labelStyle={{ color: '#fff' }}
                    />
                    <Bar dataKey="new_users" fill="#3b82f6" name="New Users" />
                    <Bar dataKey="with_pass" fill="#10b981" name="With Pass" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {userGrowth?.insights && (
                <div className="mt-4 p-4 bg-slate-900 rounded-lg">
                  <h4 className="text-sm font-semibold text-white mb-2">Insights</h4>
                  <ul className="text-sm text-slate-400 space-y-1">
                    {userGrowth.insights.map((insight, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <ArrowRight className="h-3 w-3 text-green-400" />
                        {insight}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="passes">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Pass Sales by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={passPerformance?.sales_by_type || []}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="count"
                        nameKey="type"
                        label={({ type, count }) => `${type}: ${count}`}
                      >
                        {(passPerformance?.sales_by_type || []).map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Pass Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Active Passes</span>
                  <span className="text-xl font-bold text-white">{passPerformance?.active_passes || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-slate-900 rounded-lg">
                  <span className="text-slate-400">Bookings with Pass</span>
                  <span className="text-xl font-bold text-white">{passPerformance?.pass_bookings || 0}</span>
                </div>
                <div className="flex justify-between items-center p-3 bg-yellow-900/30 rounded-lg border border-yellow-700">
                  <span className="text-yellow-400">Expiring in 30 Days</span>
                  <span className="text-xl font-bold text-yellow-400">{passPerformance?.expiring_in_30_days || 0}</span>
                </div>
                {passPerformance?.insights && (
                  <div className="pt-4 border-t border-slate-700">
                    <h4 className="text-sm font-semibold text-white mb-2">Opportunities</h4>
                    <ul className="text-sm text-slate-400 space-y-1">
                      {passPerformance.insights.map((insight, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <ArrowRight className="h-3 w-3 text-yellow-400" />
                          {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="funnel">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Booking Funnel</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-slate-900 rounded-lg">
                    <p className="text-3xl font-bold text-blue-400">{bookingFunnel?.funnel?.searches || 0}</p>
                    <p className="text-sm text-slate-400">Searches</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900 rounded-lg">
                    <p className="text-3xl font-bold text-cyan-400">{bookingFunnel?.funnel?.prebooks || 0}</p>
                    <p className="text-sm text-slate-400">Prebooks</p>
                    <p className="text-xs text-slate-500">{bookingFunnel?.conversion_rates?.search_to_prebook || 0}% conv.</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900 rounded-lg">
                    <p className="text-3xl font-bold text-green-400">{bookingFunnel?.funnel?.completed_bookings || 0}</p>
                    <p className="text-sm text-slate-400">Completed</p>
                    <p className="text-xs text-slate-500">{bookingFunnel?.conversion_rates?.prebook_to_booking || 0}% conv.</p>
                  </div>
                  <div className="text-center p-4 bg-slate-900 rounded-lg">
                    <p className="text-3xl font-bold text-red-400">{bookingFunnel?.funnel?.cancelled || 0}</p>
                    <p className="text-sm text-slate-400">Cancelled</p>
                  </div>
                </div>
                
                <div className="p-4 bg-slate-900 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400">Overall Conversion Rate</span>
                    <span className="text-2xl font-bold text-green-400">{bookingFunnel?.conversion_rates?.overall || 0}%</span>
                  </div>
                </div>

                {bookingFunnel?.insights && (
                  <div className="p-4 bg-slate-900 rounded-lg">
                    <h4 className="text-sm font-semibold text-white mb-2">Insights</h4>
                    <ul className="text-sm text-slate-400 space-y-1">
                      {bookingFunnel.insights.map((insight, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <ArrowRight className="h-3 w-3 text-green-400" />
                          {insight}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CMSAnalytics;
