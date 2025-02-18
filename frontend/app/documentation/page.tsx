"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { ArrowRight, Search, Menu, X, BookOpen, Heart, Users, Shield } from "lucide-react";
import { Input } from "@/components/ui/input";
import FooterWrapper from "@/components/footer-wrapper";
import Navbar from "@/components/navbar";

interface DocSection {
  title: string;
  id: string;
  icon: any;
  subsections: {
    title: string;
    id: string;
    content?: string;
    image?: string;
  }[];
}

const sections: DocSection[] = [
  {
    title: "Getting Started",
    id: "getting-started",
    icon: BookOpen,
    subsections: [
      {
        title: "Welcome to Kinnected",
        id: "introduction",
        content: `Kinnected is more than a platform—it's a revolution in preserving human history. We're building a future where family legacies transcend generations, where wisdom is never lost, and where your family's story becomes part of an eternal digital tapestry.

We envision:

A civilization that no longer loses its wisdom every few generations
Families whose values and lessons transcend mortality
A society where history is no longer written in ink that fades, but in code that endures
A revolution where "legacy" is not just wealth but intelligence, philosophy, and purpose—secured and accessible forever

Through blockchain technology, we create an immutable record of your family's history:

Permanent Records: Once recorded, information cannot be altered or deleted
Cryptographic Security: Advanced encryption protects your family's privacy
Verifiable History: Every memory and document is timestamped and verified
Future-Proof Storage: Your legacy is distributed across a secure network

This isn't just a platform. This is an entirely new way to structure human history, inheritance, and memory. And we've built it to outlive us all.`,
        image: "/docs/welcome.png"
      },
      {
        title: "Quick Start",
        id: "quick-start",
        content: "Create your account and start building your family tree in minutes...",
        image: "/docs/first-steps.png"
      }
    ]
  },
  {
    title: "Technology",
    id: "technology",
    icon: Shield,
    subsections: [
      {
        title: "Immutable Legacy",
        id: "immutable-legacy",
        content: `Through integration with Arweave, users can store family photos, documents, and memories permanently in a tamper-proof environment. This gives peace of mind that their heritage will endure indefinitely, beyond the lifespan of conventional digital storage services.

Permanent Records: Once recorded, information cannot be altered or deleted, ensuring the authenticity of your family's history
Cryptographic Security: Advanced encryption protects your family's privacy while ensuring data integrity
Verifiable History: Every memory, document, and story is timestamped and verified, creating a trusted historical record
Future-Proof Storage: Your family's legacy is distributed across a secure network, ensuring it survives technological changes`,
        image: "/docs/legacy.png"
      },
      {
        title: "Digital Preservation",
        id: "preservation",
        content: `We've revolutionized how families preserve their histories:

• Intelligent Organization: AI-powered tools help categorize and connect family memories
• Interactive Archives: Create living documents that grow with your family
• Secure Sharing: Control who can access and contribute to your family's story
• Eternal Storage: Your family's legacy is preserved in a format that will remain accessible for generations`,
        image: "/docs/preservation.png"
      }
    ]
  },
  {
    title: "Features",
    id: "features",
    icon: Heart,
    subsections: [
      {
        title: "Family Tree",
        id: "family-tree",
        content: `Build a living family tree that grows with each generation:

• Interactive Visualization: See your family connections come to life
• Rich Profiles: Add stories, photos, and memories to each family member
• Collaborative Building: Let family members contribute their knowledge
• Historical Context: Understand your family's place in history`,
        image: "/docs/tree.png"
      },
      {
        title: "Memory Vault",
        id: "vault",
        content: `Create a secure digital vault for your family's most precious memories:

• Multi-Media Storage: Preserve photos, documents, videos, and audio recordings
• Smart Organization: AI helps categorize and tag your family's memories
• Controlled Access: Choose what to share and with whom
• Future-Proof Format: Ensure your memories remain accessible as technology evolves`,
        image: "/docs/vault.png"
      }
    ]
  }
];

export default function Documentation() {
  const [activeSection, setActiveSection] = useState("introduction");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSections = sections.map(section => ({
    ...section,
    subsections: section.subsections.filter(subsection =>
      subsection.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (subsection.content && subsection.content.toLowerCase().includes(searchQuery.toLowerCase()))
    )
  })).filter(section => section.subsections.length > 0);

  return (
    <div className="min-h-screen bg-white">
      <Navbar />
      
      <div className="flex min-h-[calc(100vh-4rem)] pt-20">
        {/* Sidebar */}
        <aside
          className={`
            fixed md:sticky top-16 z-30 
            w-full md:w-80 md:flex-shrink-0
            h-[calc(100vh-4rem)] md:h-[calc(100vh-4rem)]
            overflow-y-auto
            border-r bg-gray-50/40
            transition-transform duration-300
            ${isMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
          `}
        >
          <div className="p-8 space-y-8">
            <div className="relative">
              <Search className="absolute left-3 top-3.5 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search guides..."
                className="pl-10 bg-white h-12 rounded-xl border-gray-200 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <nav className="space-y-8">
              {filteredSections.map((section) => (
                <div key={section.id} className="space-y-4">
                  <div className="flex items-center gap-3 px-2">
                    <section.icon className="h-5 w-5 text-gray-400" />
                    <h4 className="font-semibold text-base text-gray-900">
                      {section.title}
                    </h4>
                  </div>
                  {section.subsections.map((subsection) => (
                    <button
                      key={subsection.id}
                      onClick={() => {
                        setActiveSection(subsection.id);
                        setIsMenuOpen(false);
                      }}
                      className={`
                        w-full text-left px-5 py-3 text-base rounded-xl
                        transition-all duration-200
                        ${activeSection === subsection.id
                          ? "bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-lg shadow-purple-500/20"
                          : "text-gray-600 hover:bg-gray-100"
                        }
                      `}
                    >
                      {subsection.title}
                    </button>
                  ))}
                </div>
              ))}
            </nav>
          </div>
        </aside>

        {/* Main content */}
        <main className="flex-1 px-6 md:px-16 py-16">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-4xl mx-auto space-y-12"
          >
            {sections.map((section) =>
              section.subsections.map((subsection) =>
                subsection.id === activeSection && (
                  <div key={subsection.id} className="space-y-8">
                    <div className="space-y-4">
                      <h1 className="text-3xl font-semibold text-gray-900">
                        {subsection.title}
                      </h1>
                      <p className="text-[15px] text-gray-600 leading-relaxed max-w-2xl tracking-wide">
                        {subsection.content}
                      </p>
                    </div>

                    {subsection.image && (
                      <div className="rounded-xl overflow-hidden border border-gray-100 shadow-lg shadow-purple-500/5 my-12">
                        <img 
                          src={subsection.image} 
                          alt={subsection.title}
                          className="w-full h-auto"
                        />
                      </div>
                    )}

                    {/* Modern feature cards with refined styling */}
                    <div className="grid md:grid-cols-2 gap-6 mt-12">
                      <div className="p-5 rounded-xl bg-gradient-to-br from-purple-50/80 to-white border border-purple-100/80">
                        <h3 className="text-base font-medium text-gray-900 mb-3">
                          Key Benefits
                        </h3>
                        <ul className="space-y-2 text-sm text-gray-600">
                          <li className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-purple-400/80" />
                            Easy to use interface
                          </li>
                          <li className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-purple-400/80" />
                            Secure storage
                          </li>
                          <li className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-purple-400/80" />
                            Family collaboration
                          </li>
                        </ul>
                      </div>

                      <div className="p-5 rounded-xl bg-gradient-to-br from-blue-50/80 to-white border border-blue-100/80">
                        <h3 className="text-base font-medium text-gray-900 mb-3">
                          Getting Help
                        </h3>
                        <p className="text-sm text-gray-600 mb-3">
                          Need assistance? Our support team is here to help you every step of the way.
                        </p>
                        <Link href="/contact">
                          <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
                            Contact Support →
                          </button>
                        </Link>
                      </div>
                    </div>

                    {/* Call to action with refined styling */}
                    <div className="mt-12 p-8 rounded-2xl bg-gradient-to-r from-[#8B5CF6]/5 via-[#6366F1]/5 to-[#8B5CF6]/5 border border-purple-100/80">
                      <h3 className="text-xl font-medium text-gray-900 mb-2">
                        Ready to preserve your family's legacy?
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">
                        Join thousands of families who trust Kinnected to keep their memories safe.
                      </p>
                      <Link href="/signup">
                        <button
                          className="text-sm font-medium text-white transition-all duration-500 flex items-center gap-2 px-6 py-2.5 rounded-lg relative overflow-hidden group hover:shadow-xl hover:shadow-purple-500/10"
                          style={{
                            background: 'linear-gradient(135deg, #8B5CF6, #6366F1)',
                          }}
                        >
                          <span className="relative z-10">Get Started</span>
                          <ArrowRight className="h-4 w-4 relative z-10 transition-transform duration-500 group-hover:translate-x-1" />
                        </button>
                      </Link>
                    </div>
                  </div>
                )
              )
            )}
          </motion.div>
        </main>
      </div>

      <FooterWrapper />
    </div>
  );
} 