/**
 * CompactSearchBar Component
 * A horizontal search bar displayed on all pages except homepage
 * Styled to match the Freestays blue theme
 */

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { format, addDays } from 'date-fns';
import { Search, MapPin, CalendarIcon, Users, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

export const CompactSearchBar = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  
  // Search state
  const [destination, setDestination] = useState('');
  const [destinationId, setDestinationId] = useState('');
  const [checkIn, setCheckIn] = useState(addDays(new Date(), 1));
  const [checkOut, setCheckOut] = useState(addDays(new Date(), 4));
  const [adults, setAdults] = useState(2);
  const [children, setChildren] = useState(0);
  const [showGuestPopover, setShowGuestPopover] = useState(false);
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Fetch destination suggestions (same API as homepage)
  const fetchSuggestions = async (searchQuery) => {
    if (searchQuery.length < 2) {
      setSuggestions([]);
      return;
    }
    try {
      const response = await fetch(`${API}/destinations/search?q=${encodeURIComponent(searchQuery)}`);
      const data = await response.json();
      setSuggestions(data.destinations || []);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
    }
  };

  const handleDestinationChange = (e) => {
    const value = e.target.value;
    setDestination(value);
    fetchSuggestions(value);
  };

  const selectDestination = (dest) => {
    setDestination(dest.name);
    setDestinationId(dest.id);  // API returns 'id', not 'destination_id'
    setShowSuggestions(false);
  };

  const handleSearch = () => {
    const params = new URLSearchParams({
      destination: destination,
      destinationId: destinationId || '',
      checkIn: format(checkIn, 'yyyy-MM-dd'),
      checkOut: format(checkOut, 'yyyy-MM-dd'),
      adults: adults.toString(),
      children: children.toString(),
      rooms: '1'
    });
    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className="bg-primary/5 border-b border-primary/10" data-testid="compact-search-bar">
      <div className="max-w-7xl mx-auto px-4 py-3">
        {/* Mobile Layout - Stacked vertically with destination prominent */}
        <div className="flex flex-col gap-3 md:hidden">
          {/* Destination Input - Full width on mobile - MUST BE FIRST */}
          <div className="relative w-full bg-white rounded-full shadow-sm border border-primary/20">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
            <Input
              placeholder={t('search.whereTo', 'Where to?')}
              value={destination}
              onChange={handleDestinationChange}
              onFocus={() => destination.length >= 2 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="pl-9 h-12 bg-transparent border-0 focus:ring-0 rounded-full text-sm w-full"
              data-testid="compact-destination-input-mobile"
            />
            {/* Mobile Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-border z-50 max-h-60 overflow-y-auto">
                {suggestions.map((dest) => (
                  <button
                    key={dest.id}
                    onClick={() => selectDestination(dest)}
                    className="w-full px-4 py-3 text-left hover:bg-primary/5 flex items-center gap-2 text-sm"
                  >
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{dest.name}</span>
                    {dest.country && <span className="text-muted-foreground text-xs">({dest.country})</span>}
                  </button>
                ))}
              </div>
            )}
          </div>
          
          {/* Date and Guest row */}
          <div className="flex items-center gap-2">
            {/* Check-in */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-10 px-2 bg-white border-primary/20 hover:border-primary rounded-full text-xs flex-1"
                >
                  <CalendarIcon className="w-3 h-3 mr-1 text-primary" />
                  <span className="truncate">{format(checkIn, 'MMM d')}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-xl" align="start">
                <Calendar
                  mode="single"
                  selected={checkIn}
                  onSelect={(date) => {
                    if (date) {
                      setCheckIn(date);
                      if (date >= checkOut) {
                        setCheckOut(addDays(date, 1));
                      }
                    }
                  }}
                  disabled={(date) => date < new Date()}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            {/* Check-out */}
            <Popover>
              <PopoverTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-10 px-2 bg-white border-primary/20 hover:border-primary rounded-full text-xs flex-1"
                >
                  <CalendarIcon className="w-3 h-3 mr-1 text-primary" />
                  <span className="truncate">{format(checkOut, 'MMM d')}</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0 rounded-xl" align="start">
                <Calendar
                  mode="single"
                  selected={checkOut}
                  onSelect={(date) => date && setCheckOut(date)}
                  disabled={(date) => date <= checkIn}
                  initialFocus
                />
              </PopoverContent>
            </Popover>
            
            {/* Guests */}
            <Popover open={showGuestPopover} onOpenChange={setShowGuestPopover}>
              <PopoverTrigger asChild>
                <Button 
                  variant="outline" 
                  className="h-10 px-2 bg-white border-primary/20 hover:border-primary rounded-full text-xs flex-1"
                >
                  <Users className="w-3 h-3 mr-1 text-primary" />
                  <span className="truncate">{adults}A, {children}C</span>
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-64 p-4 rounded-xl" align="center">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t('search.adults', 'Adults')}</span>
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-8 h-8 p-0 rounded-full"
                        onClick={() => setAdults(Math.max(1, adults - 1))}
                      >
                        -
                      </Button>
                      <span className="w-6 text-center font-medium">{adults}</span>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-8 h-8 p-0 rounded-full"
                        onClick={() => setAdults(Math.min(10, adults + 1))}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">{t('search.children', 'Children')}</span>
                    <div className="flex items-center gap-3">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-8 h-8 p-0 rounded-full"
                        onClick={() => setChildren(Math.max(0, children - 1))}
                      >
                        -
                      </Button>
                      <span className="w-6 text-center font-medium">{children}</span>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="w-8 h-8 p-0 rounded-full"
                        onClick={() => setChildren(Math.min(6, children + 1))}
                      >
                        +
                      </Button>
                    </div>
                  </div>
                  <Button 
                    className="w-full rounded-full bg-primary hover:bg-primary/90"
                    onClick={() => setShowGuestPopover(false)}
                  >
                    {t('common.done', 'Done')}
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
            
            {/* Search Button */}
            <Button 
              onClick={handleSearch}
              className="h-10 px-4 bg-primary hover:bg-primary/90 text-white rounded-full font-semibold shadow-md"
            >
              <Search className="w-4 h-4" />
            </Button>
          </div>
        </div>
        
        {/* Desktop Layout - Horizontal row */}
        <div className="hidden md:flex items-center gap-3">
          {/* Destination Input */}
          <div className="relative flex-1 min-w-[180px]">
            <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-primary" />
            <Input
              placeholder={t('search.whereTo', 'Where to?')}
              value={destination}
              onChange={handleDestinationChange}
              onFocus={() => destination.length >= 2 && setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 200)}
              className="pl-9 h-10 bg-white border-primary/20 focus:border-primary rounded-full text-sm"
              data-testid="compact-destination-input"
            />
            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg border border-border z-50 max-h-60 overflow-y-auto">
                {suggestions.map((dest) => (
                  <button
                    key={dest.id}
                    onClick={() => selectDestination(dest)}
                    className="w-full px-4 py-2 text-left hover:bg-primary/5 flex items-center gap-2 text-sm"
                  >
                    <MapPin className="w-4 h-4 text-primary" />
                    <span>{dest.name}</span>
                    {dest.country && <span className="text-muted-foreground text-xs">({dest.country})</span>}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Check-in Date */}
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="h-10 px-3 bg-white border-primary/20 hover:border-primary rounded-full text-sm min-w-[120px] justify-start"
                data-testid="compact-checkin-btn"
              >
                <CalendarIcon className="w-4 h-4 mr-2 text-primary" />
                <span className="truncate">{format(checkIn, 'MMM d')}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-xl" align="start">
              <Calendar
                mode="single"
                selected={checkIn}
                onSelect={(date) => {
                  if (date) {
                    setCheckIn(date);
                    if (date >= checkOut) {
                      setCheckOut(addDays(date, 1));
                    }
                  }
                }}
                disabled={(date) => date < new Date()}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Check-out Date */}
          <Popover>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="h-10 px-3 bg-white border-primary/20 hover:border-primary rounded-full text-sm min-w-[120px] justify-start"
                data-testid="compact-checkout-btn"
              >
                <CalendarIcon className="w-4 h-4 mr-2 text-primary" />
                <span className="truncate">{format(checkOut, 'MMM d')}</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 rounded-xl" align="start">
              <Calendar
                mode="single"
                selected={checkOut}
                onSelect={(date) => date && setCheckOut(date)}
                disabled={(date) => date <= checkIn}
                initialFocus
              />
            </PopoverContent>
          </Popover>

          {/* Guests */}
          <Popover open={showGuestPopover} onOpenChange={setShowGuestPopover}>
            <PopoverTrigger asChild>
              <Button 
                variant="outline" 
                className="h-10 px-3 bg-white border-primary/20 hover:border-primary rounded-full text-sm min-w-[140px] justify-start"
                data-testid="compact-guests-btn"
              >
                <Users className="w-4 h-4 mr-2 text-primary" />
                <span className="truncate">{adults} {t('search.adults', 'Adults')}, {children} {t('search.children', 'Children')}</span>
                <ChevronDown className="w-4 h-4 ml-auto text-muted-foreground" />
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-64 p-4 rounded-xl" align="start">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t('search.adults', 'Adults')}</span>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-8 h-8 p-0 rounded-full"
                      onClick={() => setAdults(Math.max(1, adults - 1))}
                    >
                      -
                    </Button>
                    <span className="w-6 text-center font-medium">{adults}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-8 h-8 p-0 rounded-full"
                      onClick={() => setAdults(Math.min(10, adults + 1))}
                    >
                      +
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">{t('search.children', 'Children')}</span>
                  <div className="flex items-center gap-3">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-8 h-8 p-0 rounded-full"
                      onClick={() => setChildren(Math.max(0, children - 1))}
                    >
                      -
                    </Button>
                    <span className="w-6 text-center font-medium">{children}</span>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-8 h-8 p-0 rounded-full"
                      onClick={() => setChildren(Math.min(6, children + 1))}
                    >
                      +
                    </Button>
                  </div>
                </div>
                <Button 
                  className="w-full rounded-full bg-primary hover:bg-primary/90"
                  onClick={() => setShowGuestPopover(false)}
                >
                  {t('common.done', 'Done')}
                </Button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Search Button */}
          <Button 
            onClick={handleSearch}
            className="h-10 px-6 bg-primary hover:bg-primary/90 text-white rounded-full font-semibold shadow-md hover:shadow-lg transition-all"
            data-testid="compact-search-btn"
          >
            <Search className="w-4 h-4 mr-2" />
            {t('search.searchButton', 'Search')}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CompactSearchBar;
