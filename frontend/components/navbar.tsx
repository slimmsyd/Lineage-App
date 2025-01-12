"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ModeToggle } from "@/components/mode-toggle";
import { NavigationMenu, NavigationMenuItem, NavigationMenuLink, NavigationMenuList } from "@/components/ui/navigation-menu";
import { BookOpenIcon, MailIcon, Menu, ArrowRight } from "lucide-react";
import { useSession } from "next-auth/react";
import Image from "next/image";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";


import { signIn, signOut } from "next-auth/react";
const routes = [
  {
    href: "#product",
    label: "Resources",
    icon: () => <Image src="/assets/productlogo.svg" alt="Product" width={16} height={16} />,
  },
  {
    href: "#reason",
    label: "X(Twitter)",
    icon: BookOpenIcon,
  },
  {
    href: "#pricing",
    label: "Dashboard",
    icon: MailIcon,
  },
];





export default function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScroll = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    
    // Remove the # from the href
    const targetId = href.replace('#', '');
    const element = document.getElementById(targetId);
    
    if (element) {
      const navbarHeight = 64; // This is your navbar height (h-16 = 64px)
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - navbarHeight;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  return (
    <header className={cn(
      "sticky top-0 z-50 w-full transition-all duration-300 ease-in-out",
      isScrolled && "bg-white shadow-[0px_4px_20px_rgba(0,0,0,0.1)]"
    )}>
      <div className=" flex h-16 items-center w-full md:px-[52px] px-8">
        <div className="mr-8 inline-flex items-center gap-2">
        <button
          className="md:hidden ml-auto"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
        >
          <Menu className="h-6 w-6" />
        </button>

          <Link href="/" className="flex text-black items-center space-x-2">
            <Image src="/assets/HomeLogo.png" alt="Product" width={16} height={16} />
            <span className="font-bold">TheLineage</span>
          </Link>
       
        </div>
     
        <NavigationMenu className="hidden md:flex">
          <NavigationMenuList>
            {routes.map((route) => {
              const Icon = route.icon;
              return (
                <NavigationMenuItem key={route.href}>
                  <a 
                    // href={route.href} 
                    // legacyBehavior  
                        // passHref

                        onClick={(e) => handleScroll(e, route.href)}
                    
                    >
                    <NavigationMenuLink
                      className={cn(
                        "group cursor-pointer inline-flex h-9 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium text-black transition-colors hover:bg-white hover:text-black focus:bg-white focus:text-black focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-white/50 data-[state=open]:bg-white/50",
                        pathname === route.href && "bg-white/50"
                      )}
                    >
                      <Icon className="mr-2 h-4 w-4" />
                      {route.label}
                    </NavigationMenuLink>
                  </a>
                </NavigationMenuItem>
              );
            })}
          </NavigationMenuList>
        </NavigationMenu>
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.2 }}
              className="absolute top-16 left-0 right-0 bg-background border-b"
            >
              <nav className="flex flex-col p-4">
                {routes.map((route) => {
                  const Icon = route.icon;
                  return (
                    <Link
                      key={route.href}
                      href={route.href}
                      className={cn(
                        "flex items-center space-x-2 px-4 py-3 text-sm hover:bg-accent rounded-md",
                        pathname === route.href && "bg-accent/50"
                      )}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Icon className="h-4 w-4" />
                      <a
                      onClick={(e) => handleScroll(e, route.href)}
                      >{route.label}</a>
                    </Link>
                  );
                })}
              </nav>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="ml-auto flex items-center space-x-4">
          {/* <ModeToggle /> */}

          {/* <Button
          className = "bg-[#222222] text-white hover:bg-[#222222]/80"
          
          >Sign In With Wallet</Button> */}
          {session ? (
            <div className="flex items-center space-x-4">
                  <Button 
                  onClick={() => signOut()}
              className="text-black cursor-pointer transition-all duration-200 hover:text-gray-600"
              >Sign Out</Button>
            <Link
              href="/app/dashboard"
              className="text-sm font-medium text-white transition-all duration-300 flex items-center gap-2 px-4 py-2 rounded-[7px] hover:shadow-lg transform hover:scale-[1.02] hover:gap-3"
              style={{
                background: 'linear-gradient(to right, #666666, #000000)',
                border: '1px solid rgba(0,0,0,0.1)',
                backgroundSize: '200% 100%',
                backgroundPosition: '0 0',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundPosition = '100% 0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundPosition = '0 0';
              }}
            >
              Go to Dashboard
              <ArrowRight className="h-4 w-4 transition-all duration-300" />
            </Link>
            </div>
          ) : (
            <div className="flex items-center space-x-4">
                 <Link
              href="/signup"
              className="text-black cursor-pointer transition-all duration-200 hover:text-gray-600"
              >Sign In</Link>
            <Link
              href="#"
              className="text-sm font-medium text-white transition-all duration-300 flex items-center gap-2 px-4 py-2 rounded-[7px] hover:shadow-lg transform hover:scale-[1.02] hover:gap-3"
              style={{
                background: 'linear-gradient(to right, #666666, #000000)',
                border: '1px solid rgba(0,0,0,0.1)',
                backgroundSize: '200% 100%',
                backgroundPosition: '0 0',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundPosition = '100% 0';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundPosition = '0 0';
              }}
            >
              Get Started
              <ArrowRight className="h-4 w-4 transition-all duration-300" />
            </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}