"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff, Mail } from "lucide-react";

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle signup logic here
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-[1200px] h-[700px] flex rounded-3xl overflow-hidden bg-white shadow-2xl">
        {/* Left side - Form */}
        <div className="w-full md:w-1/2 p-8 md:p-12 flex flex-col justify-center">
          <div className="mb-8">
            <div className="h-12 w-12 bg-white rounded-full flex items-center justify-center mb-6 border border-gray-200">
              <Image
                src="/assets/HomeLogo.png"
                alt="Logo"
                width={32}
                height={32}
                className="object-contain"
              />
            </div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Create an account</h1>
            <p className="text-gray-500">Start preserving your family history today!</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <div className="relative">
                <Input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white border-gray-200 h-12 pl-4 pr-10 text-gray-900 placeholder:text-gray-400 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
                <Mail className="absolute right-3 top-3 h-6 w-6 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-white border-gray-200 h-12 pl-4 pr-10 text-gray-900 placeholder:text-gray-400 rounded-xl focus:ring-2 focus:ring-gray-900 focus:border-transparent"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 focus:outline-none"
                >
                  {showPassword ? (
                    <EyeOff className="h-6 w-6 text-gray-400" />
                  ) : (
                    <Eye className="h-6 w-6 text-gray-400" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full bg-gray-900 hover:bg-gray-800 text-white h-12 rounded-xl font-medium transition-all duration-200 border border-gray-900 shadow-[0_2px_8px_rgba(0,0,0,0.08)] hover:shadow-[0_4px_12px_rgba(0,0,0,0.12)]"
            >
              Sign Up
            </Button>
          </form>

          <p className="mt-6 text-center text-gray-500">
            Already have an account?{" "}
            <Link href="/signin" className="text-gray-900 hover:underline font-medium">
              Sign in
            </Link>
          </p>
        </div>

        {/* Right side - Illustration */}
        <div className="hidden md:block w-1/2 relative bg-gradient-to-b from-gray-50 to-white rounded-r-3xl">
          <div className="absolute inset-0">
            {/* Clouds */}
            <div className="absolute top-[10%] left-[20%] w-16 h-8 bg-white/10 rounded-full blur-lg"></div>
            <div className="absolute top-[30%] right-[15%] w-20 h-10 bg-white/10 rounded-full blur-lg"></div>
            <div className="absolute bottom-[20%] left-[30%] w-24 h-12 bg-white/10 rounded-full blur-lg"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <Image
              src="/assets/AIRobot.png"
              alt="Decorative illustration"
              width={400}
              height={400}
              className="object-contain transform hover:scale-105 transition-transform duration-300"
              priority
            />
          </div>
        </div>
      </div>
    </div>
  );
}