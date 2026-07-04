import { motion } from 'framer-motion';
import { Link } from 'react-router';
import { ArrowLeft, FileText } from 'lucide-react';
import Navbar from '../sections/Navbar';
import Footer from '../sections/Footer';

const sections = [
  {
    title: '1. Acceptance of Terms',
    content: `By accessing or using TaskUp ("the Platform"), you agree to be bound by these Terms of Service and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this platform. These terms apply to all visitors, users, and others who access or use the Platform.`,
  },
  {
    title: '2. Eligibility',
    content: `You must be at least 18 years of age to use TaskUp. By using this platform, you represent and warrant that you are 18 years of age or older. We reserve the right to terminate your account and refuse any and all current or future use of the Platform if we discover that you are under 18 years of age. TaskUp is intended for users in Pakistan only.`,
  },
  {
    title: '3. Account Registration',
    content: `To access certain features of the Platform, you must register for an account. You agree to provide accurate, current, and complete information during registration and to update such information to keep it accurate, current, and complete. You are responsible for safeguarding your password and for all activities that occur under your account. You agree to notify us immediately of any unauthorized use of your account.`,
  },
  {
    title: '4. Task Completion Rules',
    content: `Users may only claim one task at a time. Once a task is claimed, it must be completed and submitted before claiming another. Submitting false, fabricated, or plagiarized proof of task completion is strictly prohibited and will result in immediate account termination. All task submissions are reviewed by our admin team within 1–6 hours. Approved tasks earn real money credited to your account balance.`,
  },
  {
    title: '5. Earnings & Withdrawals',
    content: `Earnings are credited to your account balance upon admin approval of your task submissions. The minimum withdrawal amount is PKR 500. All withdrawals are processed manually within 24–48 hours of the request. We reserve the right to hold, delay, or cancel withdrawals if we suspect fraudulent activity, policy violations, or if additional verification is required. TaskUp is not liable for delays caused by banking systems.`,
  },
  {
    title: '6. Referral Program',
    content: `TaskUp offers a referral program that allows users to earn commission based on the tasks completed by users they refer. Commission rates vary based on the referral tier and cycle as described on the Referrals page. Commission earnings are subject to the same withdrawal rules as regular task earnings. Manipulating the referral system through fake accounts or fraudulent means will result in account termination and forfeiture of all earnings.`,
  },
  {
    title: '7. Prohibited Activities',
    content: `You agree not to: (a) create multiple accounts; (b) use automated tools, bots, or scripts to complete tasks; (c) submit false or fabricated task proof; (d) manipulate referral links fraudulently; (e) share your account credentials with others; (f) attempt to hack, reverse engineer, or compromise the platform; (g) use the platform for any unlawful purpose. Violations may result in account suspension, termination, and forfeiture of earnings.`,
  },
  {
    title: '8. Intellectual Property',
    content: `The Platform and its original content, features, and functionality are and will remain the exclusive property of TaskUp and its licensors. Our trademarks and trade dress may not be used in connection with any product or service without the prior written consent of TaskUp. You may not copy, modify, or distribute any part of our platform without explicit permission.`,
  },
  {
    title: '9. Advertising',
    content: `TaskUp displays third-party advertisements on the platform to generate revenue that supports our services. By using TaskUp, you agree to be shown advertisements. We are not responsible for the content of third-party advertisements. Clicking on third-party advertisements may redirect you to external websites, and we are not responsible for the content or privacy practices of those websites.`,
  },
  {
    title: '10. Disclaimer of Warranties',
    content: `TaskUp is provided on an "AS IS" and "AS AVAILABLE" basis without any warranties of any kind, either express or implied. We do not guarantee that the platform will be uninterrupted, error-free, or free of viruses. We do not guarantee specific earnings amounts, as task availability and admin approvals may vary. We reserve the right to modify task prices, withdrawal limits, and referral rates at any time.`,
  },
  {
    title: '11. Limitation of Liability',
    content: `In no event shall TaskUp, its directors, employees, partners, agents, or affiliates, be liable for any indirect, incidental, special, consequential, or punitive damages, including without limitation, loss of profits, data, or goodwill, arising out of or in connection with your use of the Platform. Our total liability to you shall not exceed the amount you have earned but not yet withdrawn from your account.`,
  },
  {
    title: '12. Termination',
    content: `We may terminate or suspend your account immediately, without prior notice or liability, for any reason, including without limitation if you breach these Terms. Upon termination, your right to use the Platform will immediately cease. If your account is terminated due to policy violations, any pending or unprocessed earnings may be forfeited. You may terminate your account at any time through the Profile settings.`,
  },
  {
    title: '13. Changes to Terms',
    content: `We reserve the right to modify or replace these Terms at any time at our sole discretion. We will provide notice of any significant changes by updating the date at the top of this page. Your continued use of the Platform after any changes constitutes your acceptance of the new Terms. If you do not agree to the new terms, please stop using the Platform.`,
  },
  {
    title: '14. Contact Information',
    content: `For any questions about these Terms of Service, please contact us at alifarazmalik07@gmail.com or via WhatsApp at +92 310 7306812. Our team typically responds within 24–48 hours.`,
  },
];

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#14313C]">
      <Navbar />
      <div className="max-w-4xl mx-auto px-6 pt-32 pb-20">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Link to="/" className="inline-flex items-center gap-2 text-white/50 hover:text-white transition-colors mb-6 text-sm">
            <ArrowLeft className="w-4 h-4" /> Back to Home
          </Link>

          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 bg-[#C8F5FF]/20 rounded-2xl flex items-center justify-center">
              <FileText className="w-6 h-6 text-[#C8F5FF]" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold text-white">Terms of Service</h1>
              <p className="text-white/40 text-sm mt-1">Last updated: July 2025</p>
            </div>
          </div>

          <p className="text-white/60 text-sm leading-relaxed mb-10 p-4 bg-white/5 border border-[#C8F5FF]/10 rounded-2xl">
            Please read these Terms of Service carefully before using TaskUp. These terms govern your use of our platform and constitute a legally binding agreement between you and TaskUp.
          </p>
        </motion.div>

        <div className="space-y-6">
          {sections.map((section, i) => (
            <motion.div key={section.title}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.04 * i }}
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
