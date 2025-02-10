"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Minus } from "lucide-react";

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

export default function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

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
              <a
                href="#"
                className="text-indigo-600 font-medium hover:text-indigo-500 transition-colors"
              >
                Contact our support team
              </a>
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
} 