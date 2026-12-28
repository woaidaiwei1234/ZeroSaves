import React, { useState } from 'react';
import { Gamepad2 } from 'lucide-react';
import type { GameEntry } from '../types/saves';
import { getSteamCoverUrl, getSteamHeroUrl } from '../utils/helpers';

interface GamePosterProps {
  game: GameEntry;
  variant?: 'portrait' | 'hero' | 'thumb';
  locale: 'zh' | 'en';
  className?: string;
}

export const GamePoster: React.FC<GamePosterProps> = ({
  game,
  variant = 'portrait',
  locale,
  className = '',
}) => {
  const [loaded, setLoaded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);
  const src = variant === 'hero' ? getSteamHeroUrl(game.steamAppId) : getSteamCoverUrl(game.steamAppId);
  const [c1, c2] = game.accentColors;

  const fallbackStyle: React.CSSProperties = {
    background: `radial-gradient(circle at 22% 18%, ${c1}ee, transparent 62%), linear-gradient(150deg, ${c2} 0%, #0b0f19 100%)`,
  };

  return (
    <div className={`zs-poster-shell ${variant} ${className}`}>
      {/* Always render bespoke art beneath so slow/offline images never show blank or half-decoded tiles */}
      <div className={`zs-poster-fallback ${variant}`} style={fallbackStyle}>
        <div className="zs-poster-grid-overlay" />
        <div className="zs-poster-fallback-inner">
          <span className="zs-poster-badge-year">{game.releaseYear}</span>
          <Gamepad2 size={variant === 'thumb' ? 18 : 28} className="zs-poster-icon" />
          {variant !== 'thumb' && (
            <>
              <div className="zs-poster-fallback-title">
                {locale === 'zh' ? game.titleZh : game.titleEn}
              </div>
              <div className="zs-poster-fallback-dev">{game.developer}</div>
            </>
          )}
        </div>
      </div>

      {src && !imgFailed && (
        <img
          src={src}
          alt={locale === 'zh' ? game.titleZh : game.titleEn}
          loading="lazy"
          className={`zs-poster-img ${variant} ${loaded ? 'is-loaded' : ''}`}
          onLoad={() => setLoaded(true)}
          onError={() => setImgFailed(true)}
        />
      )}
    </div>
  );
};
