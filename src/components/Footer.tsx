import React from 'react';
import { Link } from 'react-router-dom';
import { useMarketplace } from '../context/MarketplaceContext';
import { parseFooterLink } from '../types';
import { BrandWordmark } from './BrandWordmark';

export const Footer: React.FC = () => {
  const { siteSettings, categories, setSelectedCategoryId } = useMarketplace();

  const brandName = siteSettings?.siteName || 'Beatrix.gl';
  const paymentBadges = siteSettings?.paymentBadges || [];
  const supportLinks = (siteSettings?.supportLinks || []).map(parseFooterLink);
  const legalLinks = (siteSettings?.legalLinks || []).map(parseFooterLink);

  return (
    <footer className="bg-black text-white border-t border-neutral-800 mt-14 w-full max-w-full overflow-x-hidden min-w-0 transition-colors shadow-[0_-8px_30px_rgba(0,0,0,0.45)]">
      {/* Optional Payment Method Badges Strip */}
      {paymentBadges.length > 0 && (
        <div className="border-b border-neutral-800 w-full bg-neutral-950">
          <div className="max-w-[1400px] w-full max-w-full min-w-0 mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-center gap-1.5">
            <span className="text-[10px] text-neutral-300 mr-1 font-medium">Supported Payments:</span>
            {paymentBadges.map((badge, idx) => (
              <span
                key={`${badge}_${idx}`}
                className="px-1.5 py-0.5 rounded-md bg-neutral-900 text-[10px] font-mono font-medium text-white border border-neutral-700"
              >
                {badge}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Main Footer Columns */}
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-5 sm:py-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-5">
        {/* Column 1: Brand Summary */}
        <div className="space-y-1.5">
          <div>
            <BrandWordmark name={brandName} size="sm" />
          </div>
          <p className="font-editorial text-[11px] text-neutral-300 font-normal leading-snug max-w-xs">
            {siteSettings?.heroSubtitle ||
              'Digital gaming marketplace for in-game currency, verified accounts, rare items, and boosting services.'}
          </p>
        </div>

        {/* Column 2: Marketplace Categories */}
        <div>
          <h3 className="font-vintage font-medium text-xs text-white mb-1 tracking-tight">
            Marketplace Categories
          </h3>
          {categories.length === 0 ? (
            <p className="text-[10px] text-neutral-400 font-normal leading-snug">No categories configured yet.</p>
          ) : (
            <ul className="space-y-0.5 text-[11px] text-neutral-300 font-normal">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    to="/"
                    onClick={() => setSelectedCategoryId(cat.id)}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Column 3: Support Navigation */}
        <div>
          <h3 className="font-vintage font-medium text-xs text-white mb-1 tracking-tight">
            Support &amp; Buyer Care
          </h3>
          {supportLinks.length === 0 ? (
            <ul className="space-y-0.5 text-[11px] text-neutral-300 font-normal">
              <li>
                <Link to="/orders" className="hover:text-white hover:underline transition-colors">
                  Order Lookup &amp; Status
                </Link>
              </li>
              <li>
                <span className="text-neutral-400 text-[10px]">
                  Additional support links configurable in site settings.
                </span>
              </li>
            </ul>
          ) : (
            <ul className="space-y-0.5 text-[11px] text-neutral-300 font-normal">
              {supportLinks.map((item, idx) => (
                <li key={`${item.label}_${idx}`}>
                  <a
                    href={item.url}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Column 4: Legal & Marketplace Rules */}
        <div>
          <h3 className="font-vintage font-medium text-xs text-white mb-1 tracking-tight">
            Legal &amp; Rules
          </h3>
          {legalLinks.length === 0 ? (
            <p className="text-[10px] text-neutral-400 font-normal leading-snug">
              Legal and marketplace policy links can be configured in global site settings.
            </p>
          ) : (
            <ul className="space-y-0.5 text-[11px] text-neutral-300 font-normal">
              {legalLinks.map((item, idx) => (
                <li key={`${item.label}_${idx}`}>
                  <a
                    href={item.url}
                    className="hover:text-white hover:underline transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-neutral-800 py-2.5 bg-black">
        <div className="max-w-[1400px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-1 text-[10px] text-neutral-300 font-normal">
          <a
            href="https://polarithweb.github.io"
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-white hover:underline transition-colors"
          >
            © {new Date().getFullYear()} Copyright holder: Polarith Web
          </a>
          <span>All game titles and trademarks belong to their respective owners.</span>
        </div>
      </div>
    </footer>
  );
};

