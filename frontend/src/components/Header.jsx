import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogTrigger } from '@/components/ui/dialog';
import { 
  Building2, ChevronDown, Menu, LogOut, Ticket, Tag, Crown, Zap 
} from 'lucide-react';
import AuthDialog from './AuthDialog';

const Header = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass border-b border-white/20" data-testid="header">
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          <Link to="/" className="flex items-center gap-2" data-testid="logo">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center">
              <Building2 className="w-6 h-6 text-primary-foreground" />
            </div>
            <span className="font-serif text-xl md:text-2xl font-semibold text-primary">Freestays</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link to="/search" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" data-testid="nav-search">
              Find Hotels
            </Link>
            <Link to="/last-minute" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <Zap className="w-4 h-4" /> Last Minute
            </Link>
            {user && (
              <Link to="/dashboard" className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors" data-testid="nav-dashboard">
                My Bookings
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-4">
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center gap-2" data-testid="user-menu">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={user.picture} />
                      <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                        {user.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="hidden md:block text-sm font-medium">{user.name?.split(' ')[0]}</span>
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <div className="px-3 py-2">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    {user.pass_type && user.pass_type !== 'free' && (
                      <Badge className="mt-1 bg-accent text-accent-foreground text-xs">
                        <Crown className="w-3 h-3 mr-1" />
                        {user.pass_type === 'annual' ? 'Annual' : 'Active'} Pass
                      </Badge>
                    )}
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => navigate('/dashboard')} data-testid="menu-dashboard">
                    <Ticket className="w-4 h-4 mr-2" /> My Bookings
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => navigate('/dashboard?tab=passcode')} data-testid="menu-passcode">
                    <Tag className="w-4 h-4 mr-2" /> My Pass Code
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-destructive" data-testid="menu-logout">
                    <LogOut className="w-4 h-4 mr-2" /> Log Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="flex items-center gap-2">
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" className="hidden md:flex" data-testid="login-btn">Sign In</Button>
                  </DialogTrigger>
                  <AuthDialog />
                </Dialog>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button className="rounded-full px-6" data-testid="signup-btn">Get Started</Button>
                  </DialogTrigger>
                  <AuthDialog defaultTab="register" />
                </Dialog>
              </div>
            )}

            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent>
                <SheetHeader>
                  <SheetTitle className="font-serif">Menu</SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 mt-8">
                  <Link to="/search" className="text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>Find Hotels</Link>
                  <Link to="/last-minute" className="text-lg font-medium flex items-center gap-2" onClick={() => setMobileMenuOpen(false)}>
                    <Zap className="w-5 h-5" /> Last Minute Deals
                  </Link>
                  {user && (
                    <Link to="/dashboard" className="text-lg font-medium" onClick={() => setMobileMenuOpen(false)}>My Bookings</Link>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
