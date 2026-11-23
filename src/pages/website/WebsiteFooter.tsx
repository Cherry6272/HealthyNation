import React from 'react';
import { Link } from 'react-router-dom';
import { useBrand } from '../../context/BrandContext';
import { Instagram, MapPin, Phone, Mail, Clock, ShieldCheck } from 'lucide-react';

export const WebsiteFooter: React.FC = () => {
  const { settings } = useBrand();

  return (
    <footer className="bg-forest-950 text-white pt-16 pb-12 border-t border-forest-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-800 border border-olive-500/30 flex items-center justify-center font-editorial italic font-bold text-olive-400 text-lg">
                {(settings.cafeName || 'H').charAt(0)}
              </div>
              <span className="font-editorial text-xl font-bold tracking-tight text-white">
                {settings.cafeName}
              </span>
            </div>
            <p className="text-xs text-warm-300 leading-relaxed">
              {settings.description}
            </p>
            <div className="flex items-center gap-3 pt-2 text-warm-400">
              <a
                href={`https://instagram.com/${settings.instagram.replace('@', '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-olive-300 transition-colors flex items-center gap-1.5 text-xs font-medium"
              >
                <Instagram className="w-4 h-4 text-olive-400" />
                <span>{settings.instagram}</span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-warm-300">
              <li>
                <Link to="/menu" className="hover:text-white transition-colors">
                  Signature Menu & Macros
                </Link>
              </li>
              <li>
                <Link to="/subscriptions" className="hover:text-white transition-colors">
                  Prepaid Fuel Subscriptions
                </Link>
              </li>
              <li>
                <a href="/#philosophy" className="hover:text-white transition-colors">
                  Whole Food Philosophy
                </a>
              </li>
              <li>
                <a href="/#contact" className="hover:text-white transition-colors">
                  Directions & Contact
                </a>
              </li>
            </ul>
          </div>

          {/* Hours & Contact */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">
              Visit The Café
            </h4>
            <div className="space-y-2 text-xs text-warm-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-olive-400 shrink-0 mt-0.5" />
                <span>{settings.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-olive-400 shrink-0" />
                <span>{settings.openingHours}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-olive-400 shrink-0" />
                <span>{settings.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-olive-400 shrink-0" />
                <span>{settings.email}</span>
              </div>
            </div>
          </div>

          {/* Legal & Compliance */}
          <div className="space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-olive-400">
              Food Safety & Tax Compliance
            </h4>
            <div className="space-y-2 text-xs text-warm-300 font-mono">
              <div>
                <span className="text-[10px] text-warm-400 block uppercase font-sans">
                  FSSAI License
                </span>
                <span>{settings.fssaiLicNo}</span>
              </div>
              <div>
                <span className="text-[10px] text-warm-400 block uppercase font-sans">
                  GSTIN Registration
                </span>
                <span>{settings.gstNumber}</span>
              </div>
              <p className="text-[11px] text-warm-400 font-sans pt-1">
                Zero refined sugars. 100% genuine macro audits on every recipe.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-forest-900 flex flex-col sm:flex-row items-center justify-between text-xs text-warm-400 gap-4">
          <p>© {new Date().getFullYear()} {settings.cafeName}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/staff" className="text-olive-300 hover:text-white font-medium">
              Staff POS Terminal
            </Link>
            <span>•</span>
            <Link to="/admin" className="text-olive-300 hover:text-white font-medium">
              Admin Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

