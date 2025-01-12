"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function RoleSelectionPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [selectedRole, setSelectedRole] = useState("");
  const [customRole, setCustomRole] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const familyRoles = [
    { value: "parent", label: "Parent" },
    { value: "child", label: "Child" },
    { value: "sibling", label: "Sibling" },
    { value: "grandparent", label: "Grandparent" },
    { value: "aunt-uncle", label: "Aunt/Uncle" },
    { value: "cousin", label: "Cousin" },
    { value: "other", label: "Other" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session?.user?.email) return;

    setIsLoading(true);
    try {
      const response = await fetch(`/api/users/email/${session.user.email}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          familyRole: selectedRole === 'other' ? customRole : selectedRole,
        }),
      });

      if (response.ok) {
        router.push('/app/dashboard'); // Redirect to dashboard after role selection
      } else {
        console.error('Failed to update role');
      }
    } catch (error) {
      console.error('Error updating role:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
      <div className="w-full max-w-[1200px] h-[700px] gap-[20px] flex rounded-3xl overflow-hidden bg-white">
        {/* Left side - Form */}
        <div className="w-full md:w-1/2 bg-[#f3f3f38e] p-8 md:p-12 flex flex-col justify-center rounded-3xl">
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

            <h1 className="text-4xl font-bold text-gray-900 mb-2">
              Welcome to the Family
            </h1>
            <p className="text-gray-500">
              Tell us about your role in the family
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <Label htmlFor="role">What's your role in the family?</Label>
              <Select
                value={selectedRole}
                onValueChange={setSelectedRole}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select your role" />
                </SelectTrigger>
                <SelectContent>
                  {familyRoles.map((role) => (
                    <SelectItem key={role.value} value={role.value}>
                      {role.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {selectedRole === 'other' && (
                <div className="space-y-2">
                  <Label htmlFor="customRole">Specify your role</Label>
                  <Input
                    id="customRole"
                    value={customRole}
                    onChange={(e) => setCustomRole(e.target.value)}
                    placeholder="Enter your role"
                    className="bg-white border-gray-200"
                  />
                </div>
              )}
            </div>

            <Button
              type="submit"
              disabled={!selectedRole || (selectedRole === 'other' && !customRole) || isLoading}
              className="w-full bg-gray-900 hover:bg-gray-800 text-white h-12 rounded-xl font-medium transition-all duration-200"
            >
              {isLoading ? "Saving..." : "Continue"}
            </Button>
          </form>
        </div>

        {/* Right side - Illustration */}
        <div className="hidden md:block w-1/2 relative bg-[#F0EFFF] rounded-3xl">
          <div className="absolute inset-0">
            {/* Decorative elements */}
            <div className="absolute top-[10%] left-[20%] w-16 h-8 bg-white/10 rounded-full blur-lg"></div>
            <div className="absolute top-[30%] right-[15%] w-20 h-10 bg-white/10 rounded-full blur-lg"></div>
            <div className="absolute bottom-[20%] left-[30%] w-24 h-12 bg-white/10 rounded-full blur-lg"></div>
          </div>
          <div className="absolute inset-0 flex items-center justify-center p-12">
            <Image
              src="/assets/AiRobotNo.png"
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