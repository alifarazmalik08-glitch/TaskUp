import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { ArrowLeft, Shield } from 'lucide-react';
import Navbar from '../sections/Navbar';
import Footer from '../sections/Footer';

const sections = [
  {
    title: '1. Information We Collect',
    content: `We collect information you provide directly to us when you create an account, complete tasks, or contact us for support. This includes your name, email address, WhatsApp number, and financial information necessary to process withdrawals. We also automatically collect certain technical information when you use our platform, including your IP address, browser type, and usage data.`,
  },
  {
    title: '2. How We Use Your Information',
    content: `We use the information we collect to provide, maintain, and improve our services, process transactions and send related information, send technical notices and support messages, respond to your comments and questions, and comply with legal obligations. We may also use your information to send promotional communications, but you may opt out at any time.`,
  },
  {
    title: '3. Information Sharing',
    content: `We do not sell, trade, or otherwise transfer your personally identifiable information to outside parties. This does not include trusted third parties who assist us in operating our platform, conducting our business, or servicing you, as long as those parties agree to keep this information confidential. We may also release your information when we believe release is appropriate to comply with the law.`,
  },
  {
    title: '4. Data Security',
    content: `We implement appropriate technical and organizational security measures to protect your personal information against unauthorized access, alteration, disclosure, or destruction. Your account is protected by a password, and we encourage you to use a strong, unique password. We use Firebase Authentication and Firestore with security rules to protect your data.`,
  },
  {
    title: '5. Cookies & Tracking',
    content: `We use cookies and similar tracking technologies to track activity on our platform and hold certain information. Cookies are files with a small amount of data that are stored on your device. We use session cookies to operate our service and preference cookies to remember your preferences. You can instruct your browser to refuse all cookies or to indicate when a cookie is being sent.`,
  },
  {
    title: '6. Third-Party Advertising',
    content: `Our platform uses third-party advertising services (including Adsterra) to display advertisements. These third-party ad servers or ad networks use technology to send advertisements and links that appear on our platform directly to your browser. They may automatically receive your IP address when this occurs. These third-party ad networks may use cookies, JavaScript, or web beacons to measure the effectiveness of their advertisements.`,
  },
  {
    title: '7. Age Restriction',
    content: `TaskUp is strictly for users aged 18 years and older. We do not knowingly collect personal information from individuals under the age of 18. If we become aware that we have collected personal information from someone under 18, we will take immediate steps to delete such information and terminate the account.`,
  },
  {
    title: '8. Withdrawal & Payments',
    content: `All withdrawal requests are processed manually by our team within 24–48 hours. We reserve the right to verify your identity before processing any withdrawal. We are not responsible for any delays caused by banking systems or payment processors. Minimum withdrawal amounts and processing fees may apply as described in our current fee schedule.`,
  },
  {
    title: '9. Changes to This Policy',
    content: `We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the effective date. You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.`,
  },
  {
    title: '10. Contact Us',
    content: `If you have any questions about this Privacy Policy, please contact us at alifarazmalik07@gmail.com or via WhatsApp at +92 310 7306812. Our team will respond within 24–48 hours.`,
  },
];

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#14313C]">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-6 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#B9E85C]/20 rounded-2xl flex items-center justify-center">
              <Shield className="w-6 h-6 text-[#B9E85C]" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">Privacy Policy</h1>
              <p className="text-white/40 text-sm mt-1">Last updated: July 2025</p>
            </div>
          </div>

          <p className="text-white/60 text-sm leading-relaxed mb-10 p-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl">
            Your privacy is important to us. This Privacy Policy explains how TaskUp collects, uses, and protects your personal information when you use our platform. By using TaskUp, you agree to the collection and use of information in accordance with this policy.
          </p>
        </motion.div>

        <div className="space-y-6">
          {sections.map((section, i) => (
            <motion.div key={section.title}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i }}
              className="bg-white/5 border border-[#C8F5FF]/10 rounded-2xl p-6">
              <h2 className="text-lg font-bold text-white mb-3">{section.title}</h2>
              <p className="text-white/60 text-sm leading-relaxed">{section.content}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <Footer />
    </div>
  );
}
