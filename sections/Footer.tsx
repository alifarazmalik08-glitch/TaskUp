import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { Heart, Mail } from 'lucide-react';

const WA_PATH = 'M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413z';

const footerLinks = [
  {
    title: 'Platform',
    links: [
      { name: 'Home',      path: '/' },
      { name: 'Tasks',     path: '/tasks' },
      { name: 'Earnings',  path: '/earnings' },
      { name: 'Referrals', path: '/referrals' },
    ],
  },
  {
    title: 'Account',
    links: [
      { name: 'Login',    path: '/login' },
      { name: 'Sign Up',  path: '/signup' },
      { name: 'Profile',  path: '/profile' },
      { name: 'Withdraw', path: '/withdraw' },
    ],
  },
  {
    title: 'Support',
    links: [
      { name: 'Help Center',     path: '/support' },
      { name: 'Contact Us',      path: '/support' },
      { name: 'Privacy Policy',  path: '/privacy' },
      { name: 'Terms of Service',path: '/terms' },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="relative z-10 bg-[#14313C] border-t border-[#C8F5FF]/10">
      {/* Giant Background Text */}
      <div className="relative overflow-hidden py-16 px-6">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }} transition={{ duration: 1 }} className="max-w-[1440px] mx-auto">
          <h2 className="text-[12vw] sm:text-[10vw] font-bold text-[#B9E85C]/10 leading-none tracking-tighter text-center select-none"
            style={{ letterSpacing: '-0.02em' }}>
            TASKUP
          </h2>
        </motion.div>
      </div>

      {/* Footer Content */}
      <div className="max-w-[1440px] mx-auto px-6 lg:px-12 pb-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-12 mb-12">

          {/* Brand Column */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img src="/taskup-logo.png" alt="TaskUp" className="w-10 h-10 object-contain" />
              <span className="text-xl font-bold text-white">Task<span className="text-[#B9E85C]">Up</span></span>
            </Link>
            <p className="text-white/50 text-sm leading-relaxed mb-5 max-w-xs">
              Turn your daily tasks into real rewards. Join thousands of users earning every day
              on Pakistan's #1 task earning platform.
            </p>

            {/* Social icon buttons */}
            <div className="flex items-center gap-3 mb-4">
              <motion.a href="mailto:alifarazmalik07@gmail.com"
                whileHover={{ scale: 1.2, y: -3 }} whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-xl bg-[#C8F5FF]/10 hover:bg-[#B9E85C]/20 flex items-center justify-center transition-colors text-[#C8F5FF]"
                aria-label="Email">
                <Mail className="w-4 h-4" />
              </motion.a>
              <motion.a href="https://wa.me/923107306812" target="_blank" rel="noopener noreferrer"
                whileHover={{ scale: 1.2, y: -3 }} whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-xl bg-[#C8F5FF]/10 hover:bg-[#B9E85C]/20 flex items-center justify-center transition-colors text-[#C8F5FF]"
                aria-label="WhatsApp">
                <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
                  <path d={WA_PATH} />
                </svg>
              </motion.a>
            </div>

            {/* Contact text */}
            <div className="space-y-1.5">
              <a href="mailto:alifarazmalik07@gmail.com"
                className="flex items-center gap-2 text-xs text-white/40 hover:text-[#B9E85C] transition-colors">
                <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                alifarazmalik07@gmail.com
              </a>
              <a href="https://wa.me/923107306812" target="_blank" rel="noopener noreferrer"
                className="flex items-center gap-2 text-xs text-white/40 hover:text-[#B9E85C] transition-colors">
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5 flex-shrink-0" fill="currentColor">
                  <path d={WA_PATH} />
                </svg>
                +92 310 7306812
              </a>
            </div>
          </div>

          {/* Links Columns */}
          {footerLinks.map((group) => (
            <div key={group.title}>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4">{group.title}</h4>
              <ul className="space-y-3">
                {group.links.map((link) => (
                  <li key={link.name}>
                    <Link to={link.path}
                      className="text-sm text-white/50 hover:text-[#B9E85C] transition-colors duration-300">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#C8F5FF]/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-white/40 flex items-center gap-1">
            Made with <Heart className="w-3 h-3 text-[#FF6B4E]" /> by TaskUp Team
          </p>
          <p className="text-xs text-white/40">
            &copy; {new Date().getFullYear()} TaskUp. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
