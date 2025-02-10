"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus, X, Loader2, MessageSquare, Check, AlertCircle, Send } from "lucide-react";
import axios from "axios";

const faqs = [
  {
    question: "How secure is my family's data on your platform?",
    answer: "Your family's data is protected by enterprise-grade encryption and blockchain technology. We use Arweave for permanent storage and implement multiple layers of security to ensure your memories are safe and accessible only to authorized family members."
  },
  {
    question: "Can multiple family members contribute to our family archive?",
    answer: "Yes! We encourage collaborative family storytelling. Multiple family members can contribute photos, documents, and stories. Our AI helps organize and connect these contributions meaningfully within your family narrative."
  },
  {
    question: "How does the AI categorization work?",
    answer: "Our AI analyzes photos, documents, and stories to automatically identify relationships, dates, locations, and themes. It helps organize your family history chronologically and thematically, making it easier to explore and understand your family's journey."
  },
  {
    question: "What types of content can I store?",
    answer: "You can store a wide variety of content including photos, videos, documents, audio recordings, written stories, and family trees. Our platform supports multiple file formats and helps preserve the quality of your memories."
  },
  {
    question: "How do you ensure long-term accessibility?",
    answer: "By utilizing blockchain technology and distributed storage, your family's history is preserved indefinitely. We also maintain compatibility with evolving digital standards to ensure future generations can access these memories."
  }
];

const FAQItem = ({ question, answer, isOpen, onClick }: { 
  question: string; 
  answer: string; 
  isOpen: boolean; 
  onClick: () => void;
}) => {
  return (
    <motion.div
      initial={false}
      className="border-b border-gray-100 last:border-none"
    >
      <button
        className="w-full py-6 flex justify-between items-center gap-4 text-left"
        onClick={onClick}
        aria-expanded={isOpen}
      >
        <span className="text-lg font-medium text-gray-900">{question}</span>
        <motion.div
          initial={false}
          animate={{ rotate: isOpen ? 45 : 0 }}
          className="flex-shrink-0"
        >
          {isOpen ? (
            <Minus className="w-5 h-5 text-indigo-600" />
          ) : (
            <Plus className="w-5 h-5 text-gray-400" />
          )}
        </motion.div>
      </button>
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="pb-6 pr-12">
              <p className="text-gray-600">{answer}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// Support Ticket Dialog Component
const SupportDialog = ({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<'idle' | 'success' | 'error'>('idle');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus('idle');

    try {
      const response = await axios.post('/api/support', formData);
      if (response.data.success) {
        setSubmitStatus('success');
        setTimeout(() => {
          onClose();
          setFormData({ name: '', email: '', message: '' });
          setSubmitStatus('idle');
        }, 2000);
      }
    } catch (error) {
      console.error('Support ticket submission error:', error);
      setSubmitStatus('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="relative w-full max-w-lg bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl p-8 overflow-hidden"
          >
            {/* Background gradient effects */}
            <div className="absolute inset-0 bg-gradient-to-tr from-indigo-50 via-white to-purple-50 opacity-80" />
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-indigo-500 rounded-full opacity-10 blur-3xl" />
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-purple-500 rounded-full opacity-10 blur-3xl" />
            
            {/* Content */}
            <div className="relative">
              <button
                onClick={onClose}
                className="absolute -right-2 -top-2 p-2 rounded-xl hover:bg-gray-100/80 transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center">
                  <MessageSquare className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-600">
                    Contact Support
                  </h3>
                  <p className="text-gray-500">We're here to help you</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-4">
                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
                      Name
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.name}
                      onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none"
                      placeholder="Your name"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
                      Email
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none"
                      placeholder="your@email.com"
                    />
                  </div>

                  <div className="relative">
                    <label className="block text-sm font-medium text-gray-700 mb-1 ml-1">
                      Message
                    </label>
                    <textarea
                      required
                      value={formData.message}
                      onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
                      className="w-full px-4 py-3 bg-white/50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all duration-200 outline-none min-h-[120px] resize-none"
                      placeholder="How can we help you?"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full py-3 px-4 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/30 focus:ring-4 focus:ring-indigo-500/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center gap-2 font-medium"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : submitStatus === 'success' ? (
                    <>
                      <Check className="w-5 h-5" />
                      <span>Message Sent!</span>
                    </>
                  ) : submitStatus === 'error' ? (
                    <>
                      <AlertCircle className="w-5 h-5" />
                      <span>Error - Try Again</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-5 h-5" />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);

  return (
    <section className="w-full py-24 overflow-hidden bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-[1400px] mx-auto px-4">
        <div className="max-w-[800px] mx-auto">
          {/* Header */}
          <div className="text-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
            >
              <h2 className="text-4xl font-bold mb-4 bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                Frequently Asked Questions
              </h2>
              <p className="text-gray-500">
                Everything you need to know about preserving your family's legacy
              </p>
            </motion.div>
          </div>

          {/* FAQ Items */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100"
          >
            <div className="divide-y divide-gray-100">
              {faqs.map((faq, index) => (
                <FAQItem
                  key={index}
                  question={faq.question}
                  answer={faq.answer}
                  isOpen={openIndex === index}
                  onClick={() => setOpenIndex(openIndex === index ? null : index)}
                />
              ))}
            </div>
          </motion.div>

          {/* Contact Support */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="mt-12 text-center"
          >
            <p className="text-gray-500">
              Still have questions?{" "}
              <button
                onClick={() => setIsSupportOpen(true)}
                className="text-indigo-600 font-medium hover:text-indigo-500 transition-colors"
              >
                Contact our support team
              </button>
            </p>
          </motion.div>

          {/* Support Dialog */}
          <SupportDialog
            isOpen={isSupportOpen}
            onClose={() => setIsSupportOpen(false)}
          />
        </div>
      </div>
    </section>
  );
} 