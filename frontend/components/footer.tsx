"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { ArrowRight } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!email) {
      toast.error("Please enter your email address");
      return;
    }

    try {
      setIsSubmitting(true);
      
      const response = await axios.post("/api/newsletter", {
        email,
        // Adding these as optional fields since they're not collected in footer
        name: undefined,
        phoneNumber: undefined,
        location: undefined,
        gender: undefined,
        age: undefined
      });

      if (response.data.success) {
        toast.success("Successfully subscribed to newsletter!");
        setEmail(""); // Clear the input
      } else {
        toast.error(response.data.message || "Failed to subscribe");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to subscribe");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleScroll = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    e.preventDefault();

    // Remove the # from the href
    const targetId = href.replace("#", "");
    const element = document.getElementById(targetId);

    if (element) {
      const navbarHeight = 64; // Account for navbar height
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition =
        elementPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  return (
    <footer className="w-full bg-[#FAFAFA] border-t border-purple-100/30">
      <div className="py-16 md:py-24 max-w-7xl mx-auto px-6 md:px-8">
        {/* Logo Section */}
        <div className="mb-16">
          <Link href="/" className="flex items-center space-x-3">
            <Image src="/assets/KinnectLogo.png" alt="Kinnected" width={40} height={40} />
            <div className="flex flex-col">
              <span className="font-semibold text-gray-900">Kinnected</span>
              <span className="text-sm text-gray-500">Preserve Your Legacy</span>
            </div>
          </Link>
        </div>

        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-8">
          {/* Resources Column */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-6">Resources</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/documentation" className="text-[15px] text-gray-600 hover:text-[#8B5CF6] transition-colors">
                  Documentation
                </Link>
              </li>
              <li>
                <a href="#reason" onClick={(e) => handleScroll(e, "#reason")} 
                   className="text-[15px] text-gray-600 hover:text-[#8B5CF6] transition-colors">
                  About
                </a>
              </li>
            </ul>
          </div>

          {/* Legal Column */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-6">Legal</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/terms" className="text-[15px] text-gray-600 hover:text-[#8B5CF6] transition-colors">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="text-[15px] text-gray-600 hover:text-[#8B5CF6] transition-colors">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Company Column */}
          <div>
            <h3 className="text-sm font-medium text-gray-900 mb-6">Company</h3>
            <ul className="space-y-4">
              <li>
                <Link href="/directory" className="text-[15px] text-gray-600 hover:text-[#8B5CF6] transition-colors">
                  Directory
                </Link>
              </li>
              <li>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                  <span className="text-[15px] text-gray-600">All systems operational</span>
                </div>
              </li>
            </ul>
          </div>

          {/* Subscribe Column */}
          <div className="lg:pl-6">
            <h3 className="text-sm font-medium text-gray-900 mb-6">
              Stay Updated
            </h3>
            <p className="text-[15px] text-gray-600 mb-6">
              Subscribe to learn about new features and updates.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full text-gray-900 bg-white px-4 py-3 rounded-xl border border-purple-100 
                    focus:outline-none focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500
                    transition-all duration-200 text-[15px]"
                  disabled={isSubmitting}
                />
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="absolute text-gray-900 right-2 top-2 px-3 py-1.5 rounded-lg bg-gradient-to-r 
                    from-[#8B5CF6] to-[#6366F1] text-white font-medium text-sm
                    transition-all duration-200 hover:shadow-lg hover:shadow-purple-500/20
                    disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                  {isSubmitting ? 'Subscribing...' : 'Subscribe'}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
              <p className="text-xs text-gray-500">
                By subscribing, you agree to our Privacy Policy and consent to receive updates.
              </p>
            </form>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="mt-16 pt-8 border-t border-purple-100/30 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="text-[15px] text-gray-600">
            © {new Date().getFullYear()} Kinnected. All rights reserved.
          </div>
          
          {/* Social Links */}
          <div className="flex gap-6">
            <a
              href="https://x.com/kinnectedlife"
              className="text-gray-600 hover:text-[#8B5CF6] transition-colors"
              target="_blank"
              rel="noopener noreferrer"
            >
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
