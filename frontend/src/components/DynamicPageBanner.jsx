/**
 * DynamicPageBanner - Fetches and displays banners from admin panel
 * Usage: <DynamicPageBanner page="refer-a-friend" />
 */
import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import axios from 'axios';

const API = process.env.REACT_APP_BACKEND_URL + '/api';

export const DynamicPageBanner = ({ page, fallbackContent = null }) => {
  const { t, i18n } = useTranslation();
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBanner = async () => {
      try {
        const response = await axios.get(`${API}/page-banners/${page}`);
        if (response.data.banner) {
          setBanner(response.data.banner);
        }
      } catch (error) {
        console.error('Failed to fetch banner:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchBanner();
  }, [page]);

  // Don't render anything while loading or if no banner
  if (loading) return null;
  if (!banner || !banner.enabled) return fallbackContent;

  // Get translation for current language
  const currentLang = i18n.language?.substring(0, 2) || 'en';
  const translation = banner.translations?.[currentLang] || banner.translations?.en || {};
  const title = translation.title || '';
  const subtitle = translation.subtitle || '';

  // Don't show if no content
  if (!title && !subtitle && !banner.image_url) return fallbackContent;

  const gradientOpacity = (banner.gradient_opacity ?? 85) / 100;
  const bannerHeight = banner.height || 120;

  return (
    <div 
      className="text-white px-4 flex items-center justify-center relative overflow-hidden"
      style={{ 
        minHeight: `${bannerHeight}px`,
      }}
      data-testid={`page-banner-${page}`}
    >
      {/* Background Image - fills entire banner */}
      {banner.image_url && (
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${banner.image_url})`,
            backgroundSize: '100% 100%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          }}
        />
      )}
      {/* Gradient Overlay */}
      <div 
        className="absolute inset-0 bg-gradient-to-r from-blue-600 via-blue-500 to-blue-600"
        style={{ 
          opacity: gradientOpacity
        }}
      />
      {/* Content */}
      <div className="max-w-6xl mx-auto text-center py-4 relative z-10">
        {title && (
          <h2 className="font-bold text-xl md:text-2xl mb-1">{title}</h2>
        )}
        {subtitle && (
          <p className="text-sm md:text-base opacity-90">{subtitle}</p>
        )}
      </div>
    </div>
  );
};

export default DynamicPageBanner;
