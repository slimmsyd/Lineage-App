"use client";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowRight, Link as LucideLink, Rocket, Shield, Zap, ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
// Add these new imports
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import axios from "axios";
import GetStarted from "@/components/getstarted";
import Pricing from "@/components/pricing";
import Reason from "@/components/reason";
import About from "@/components/about";
import Footer from "@/components/footer";
import Navbar from "@/components/navbar";
import { gsap } from "gsap";
import Lenis from "@studio-freight/lenis";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import Image from "next/image";
import FooterWrapper from "@/components/footer-wrapper";
import SalesVideo from "@/components/salesVideo";

export default function Home() {




  // Add state for dialog
  const [isOpen, setIsOpen] = useState(false);
  const [email, setEmail] = useState("");
  // Add new state for notification dialog
  const [showNotification, setShowNotification] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState({
    type: "",
    message: "",
  });
  const [activeTab, setActiveTab] = useState("Valut");
  const [formData, setFormData] = useState({
    email: email,
    location: "",
    phoneNumber: "",
    gender: "",
    age: "",
    name: ""
  });
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = [
    {
      title: "Family Legacy",
      description: "Preserve your family's legacy with our secure digital platform. Create lasting memories that can be shared across generations.",
      image: "/home/FamilyLed.png",
      bgColor: "bg-[#F8F7FF]"
    },
    {
      title: "Organized Memories",
      description: "Keep your family memories organized and accessible. Create a structured archive that makes it easy to find and relive precious moments.",
      image: "/home/Arc.png",
      bgColor: "bg-[#F0FFF4]"
    },
    {
      title: "Immutable Archives",
      description: "Preserve your family history with blockchain technology, ensuring your memories are securely stored and accessible for generations to come.",
      image: "/home/DigitalLed.png",
      bgColor: "bg-[#FFF5F5]"
    }
  ];

  const nextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setActiveSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };


  // useEffect(() => {
  //   const lenis = new Lenis({
  //     duration: 1.2,
  //     easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  //     direction: "vertical",
  //     gestureDirection: "vertical",
  //     smooth: true,
  //     smoothTouch: false,
  //     touchMultiplier: 2,
  //     infinite: false,
  //   } as any);

  //   // Create the animation frame
  //   function raf(time: number) {
  //     lenis.raf(time);
  //     requestAnimationFrame(raf);
  //   }

  //   // Start the animation
  //   requestAnimationFrame(raf);

  //   // Register lenis as the scroll source for ScrollTrigger
  //   gsap.registerPlugin(ScrollTrigger);
  //   ScrollTrigger.defaults({ scroller: document.documentElement });

  //   // Cleanup
  //   return () => {
  //     lenis.destroy();
  //     ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
  //   };
  // }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await axios.post("/api/newsletter", formData);

      console.log(result.data);

      if (result.data.success) {
        setNotificationMessage({
          type: "success",
          message: "Successfully joined the waitlist!",
        });
        setIsOpen(false);
        setFormData({ email: "", location: "", phoneNumber: "", gender: "", age: "", name: "" });
      } else {
        setNotificationMessage({
          type: "error",
          message: result.data.message || "Email already registered",
        });
      }
    } catch (error) {
      setNotificationMessage({
        type: "error",
        message: "Failed to join waitlist. Please try again.",
      });
    }
    setShowNotification(true);
  };

  // Add this content mapping object at the component level (before the return statement)
  const tabContent = {
    Valut: {
      text: "Families can create digital legacies that stand the test of time, ensuring that memories are preserved even as digital technologies evolve. This long-term preservation aspect not only benefits immediate family members but also creates a historical record that can be shared with future generations, fostering a sense of connection to the past.",
    },
    "Data Privacy & Control": {
      text: "Preserve your family's memories forever with cutting-edge blockchain technology. Powered by Arweave, our platform offers advanced encryption and immutable storage, ensuring your digital legacy remains secure, private, and accessible only to those you trust. Take full control of your memories with unparalleled protection and peace of mind  .",
    },
    Personalization: {
      text: "Create a unique family archive that reflects your heritage and values. Customize how you organize and present your family's story with flexible templates, tagging systems, and custom categories that make sense for your family's unique narrative.",
    },
    "Collaboration & Engagement": {
      text: "Bring your family closer with AI-powered collaboration. Our technology intelligently connects the dots—identifying relationships, occupations, birthdays, and locations—to make your family tree more meaningful. Multiple family members can contribute photos, documents, and stories, creating a dynamic, ever-https://www.youtube.com/watch?v=yfB_fHCqwsQrowing archive enriched by each generation's input. ",
    },
  };

  return (
    <>
      <div className="flex flex-col items-center justify-center overflow-x-hidden">
        {/* Hero Section */}
        <section className="relative w-full py-8 md:py-24 lg:py-32 xl:py-20 h-full overflow-x-hidden">
          {/* Hero Banner Image - Visible on all devices */}
          <div className="w-full h-[150px] sm:h-[200px] md:h-[300px] relative mb-6 md:mb-8 overflow-hidden">
            <Image
              src="/home/SearchRecords.png"
              alt="Family Legacy Banner"
              fill
              className="object-cover"
              priority
              sizes="100vw"
              style={{
                borderBottom: '0.5px solid #E5E5E5',
              }}
            />
          </div>

          <div className="absolute bottom-0 left-0 z-0 w-[600px] h-[600px] hidden md:block opacity-30">
            <Image
              src="/home/family.png"
              alt="Family background"
              fill
              className="object-cover"
              priority
              sizes="(max-width: 600px) 100vw, 600px"
              style={{
                opacity: 1, // Adjust this value to make the image more/less visible
              }}
            />
          </div>

          {/* <div className="absolute top-0 right-0 z-0 w-[600px] h-[600px] hidden md:block">
            <Image
              src="/home/family2.png"
              alt="Family background 2"
              fill
              className="object-cover"
              priority
              sizes="(max-width: 600px) 100vw, 600px"
              style={{
                opacity: 1,
              }}
            />
          </div> */}

          <div className="relative z-10 flex flex-col items-start space-y-4 w-full max-w-[1400px] mx-auto px-4">
            <div className="flex flex-col items-start space-y-4 w-full max-w-[950px] mx-auto px-2 sm:px-4">
              <span
                style={{
                  background: "linear-gradient(to left, #FFFFFF, #F8F7FF)",
                  color: "black",
                  padding: "6px 12px",
                  borderRadius: "6px",
                  display: "flex",
                  flexDirection: "row",
                  alignItems: "center",
                  gap: "6px",
                  border: "0.5px solid #D2D1D1",
                  fontSize: "0.875rem",
                }}
              >
                Because every memory deserves a safe place
                <span className="bg-white rounded-md p-1 text-black flex items-center">
                  <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4" />
                </span>
              </span>
              <div className="space-y-2 text-left w-full">
                <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold tracking-tighter text-black max-w-[800px]">
                  Preserve Your Family <br className="hidden sm:block" />
                  Legacy Forever
                </h1>
                <p className="max-w-[600px] text-sm sm:text-base text-gray-500 dark:text-gray-400 mt-4">
                  Preserve, organize, and share your family's cherished memories, ensuring your legacy lasts for generations.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 mt-6 w-full">
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                  <DialogTrigger asChild>
                    <button
                      className="text-sm font-medium text-white transition-all duration-500 flex items-center justify-center gap-2 px-6 py-3 rounded-full relative overflow-hidden group w-full sm:w-auto transform hover:scale-[1.02]"
                      style={{
                        background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                        boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                        border: '1px solid rgba(255, 255, 255, 0.08)',
                      }}
                    >
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                      <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                        Join The Beta Waitlist
                      </span>
                      <ArrowRight className="h-4 w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">
                        Join the Beta Waitlist
                      </DialogTitle>
                      <DialogDescription className="text-gray-500 mt-2">
                        Be among the first to experience the future of family legacy
                        preservation. Get early access and help shape how future
                        generations connect with their roots.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                      <Input
                        type="email"
                        placeholder="Enter your email *"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          type="text"
                          placeholder="Location (Optional)"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                        
                        <Input
                          type="tel"
                          placeholder="Phone (Optional)"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all bg-transparent"
                        >
                          <option value="">Gender (Optional)</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>

                        <Input
                          type="number"
                          placeholder="Age (Optional)"
                          min="0"
                          max="120"
                          value={formData.age}
                          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full text-sm font-medium text-white transition-all duration-500 flex items-center justify-center gap-2 px-6 py-3 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                        style={{
                          background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                          boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                        <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                          Join Waitlist
                        </span>
                        <ArrowRight className="h-4 w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
                      </button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>

              <Dialog
                open={showNotification}
                onOpenChange={setShowNotification}
              >
                <DialogContent className="sm:max-w-[425px]">
                  <DialogHeader>
                    <DialogTitle
                      className={`text-xl ${
                        notificationMessage.type === "success"
                          ? "text-green-500"
                          : "text-red-500"
                      }`}
                    >
                      {notificationMessage.type === "success"
                        ? "Success!"
                        : "Error"}
                    </DialogTitle>
                    <DialogDescription className="text-gray-500 mt-2">
                      {notificationMessage.message}
                    </DialogDescription>
                  </DialogHeader>
                  <div className="mt-4">
                    <Button
                      onClick={() => setShowNotification(false)}
                      className="w-full"
                      variant={
                        notificationMessage.type === "success"
                          ? "default"
                          : "destructive"
                      }
                    >
                      Close
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </div>

            {/* <div className = "!mt-[80px]">
            <video 
              src="https://teal-artistic-bonobo-612.mypinata.cloud/ipfs/Qmbai728AC9JdVS5rbNu4Rfwadx6jpxzCebMgm62WMmJub"
              autoPlay
              loop
              playsInline
              controls
              className="max-w-[850px] w-full h-[500px] object-contain"
            />
          </div> */}

            <div className="w-full !mt-[120px]">
              <img
                src="/home/HomePage.png"
                alt="Family Legacy Platform Interface"
                className="w-full rounded-lg"
                style={{
                  boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)", 
                  border: "0.5px solid #1F1F1F",
                  borderRadius: "8px",
                }}
              />
            </div>
          </div>
        </section>

        <hr className="w-full max-w-[850px] mx-auto border-t border-gray-200 my-8" />

        <section className="w-full bg-white py-24 overflow-x-hidden">
          <div className="max-w-[1400px] mx-auto px-4">
            {/* Header and Features Section */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-[10px] mb-8 w-full">
              {/* Header Section - Takes 1 column */}
              <div className="flex flex-col justify-center">
                <span className="bg-[#8B5CF6] bg-opacity-20 text-[#8B5CF6] px-4 py-1 rounded-full text-sm font-medium inline-block w-fit">
                  USE CASES
                </span>
                <div className="flex flex-col mt-8  ">
                <h2 className="text-5xl font-bold mt-4 text-black">Precious family </h2>
                <h2 className="text-5xl font-bold text-black">moments</h2>
                </div>  
              </div>

              {/* Mobile Slider (visible only on mobile) */}
              <div className="md:hidden col-span-2 relative mt-6 w-full">
                <div className={`${slides[activeSlide].bgColor} p-6 rounded-2xl w-full`}>
                  <div className="flex flex-col items-center">
                    <div className="max-w-md mb-6 text-center px-2">
                      <h3 className="text-2xl font-bold text-black mb-3">{slides[activeSlide].title}</h3>
                      <p className="text-gray-600 text-sm mb-4">
                        {slides[activeSlide].description}
                      </p>
                      <button className="bg-white px-4 py-2 rounded-xl text-sm font-medium text-black hover:bg-gray-50 transition-colors inline-flex items-center gap-2">
                        Learn more
                        <span className="text-[14px]">→</span>
                      </button>
                    </div>
                    <div className="flex justify-center">
                      <img
                        src={slides[activeSlide].image}
                        alt={slides[activeSlide].title}
                        className="w-auto h-[200px] object-contain"
                        style={{
                          maxWidth: '100%',
                          pointerEvents: 'none'
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Navigation Arrows - Made more touch-friendly */}
                <button 
                  onClick={prevSlide}
                  className="absolute left-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-lg text-black"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={nextSlide}
                  className="absolute right-2 top-1/2 -translate-y-1/2 bg-white rounded-full p-3 shadow-lg text-black"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                {/* Navigation Dots */}
                <div className="flex justify-center gap-2 mt-4">
                  {slides.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setActiveSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all ${
                        index === activeSlide ? 'bg-[#8B5CF6] w-4' : 'bg-gray-300'
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Desktop Layout (hidden on mobile) */}
              <div className="hidden md:block md:col-span-2">
                {/* Original desktop layout */}
                <div className="bg-[#F8F7FF] p-8 rounded-3xl">
                  <div className="flex flex-col md:flex-row items-center justify-between">
                  <div className="flex justify-center">
                      <img
                        src="/home/FamilyLed.png"
                        alt="Digital Legacy"
                        className="w-auto h-[400px] object-contain"
                        style={{
                          maxWidth: '100%',
                          pointerEvents: 'none'
                        }}
                      />
                    </div>
                    <div className="max-w-md mb-8 md:mb-0">
                      <h3 className="text-3xl font-bold text-black mb-4">Family Legacy</h3>
                      <p className="text-gray-600 !text-[16px] mb-6">
                        Preserve your family's legacy with our secure digital platform. Create lasting memories that can be shared across generations.
                      </p>
                      <button className="bg-transparent text-black px-6 py-3 rounded-xl text-sm font-medium border border-black/50 transition-colors inline-flex items-center gap-2 hover:bg-black/5">
                        Learn more
                        <span className="text-[16px]">→</span>
                      </button>
                    </div>
               
                  </div>
                </div>
              </div>
            </div>

            {/* Second row of feature cards (desktop only) */}
            <div className="hidden md:grid md:grid-cols-2 gap-4 mb-8">
              {/* Financial System Card */}
              <div className="bg-[#F0FFF4] p-8 rounded-3xl">
                <div className="flex flex-col md:flex-row items-center justify-between">
                  <div className="max-w-md mb-8 md:mb-0">
                    <h3 className="text-3xl font-bold text-black mb-4">
                      Organized Memories
                    </h3>
                    <p className="text-gray-600 !text-[16px] mb-6">
                      Keep your family memories organized and accessible. Create a structured archive that makes it easy to find and relive precious moments.
                    </p>
                    <button className="bg-transparent text-black px-6 py-3 rounded-xl text-sm font-medium border border-black/50 transition-colors inline-flex items-center gap-2 hover:bg-black/5">
                      Learn more
                      <span className="text-[16px]">→</span>
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img
                      src="/home/Arc.png"
                      alt="Financial System"
                      className="w-auto h-48 md:h-[300px] object-contain"
                      style={{
                        maxWidth: '400px',
                        pointerEvents: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Network Card */}
              <div className="bg-[#FFF5F5] p-8 rounded-3xl">
                <div className="flex flex-col md:flex-row items-center justify-between">
                  <div className="max-w-md mb-8 md:mb-0">
                    <h3 className="text-3xl font-bold text-black mb-4">
                      Immutable Archives
                    </h3>
                    <p className="text-gray-600 !text-[16px] mb-6">
                      Preserve your family history with blockchain technology, ensuring your memories are securely stored and accessible for generations to come.
                    </p>
                    <button className="bg-transparent text-black px-6 py-3 rounded-xl text-sm font-medium border border-black/50 transition-colors inline-flex items-center gap-2 hover:bg-black/5">
                      Learn more
                      <span className="text-[16px]">→</span>
                    </button>
                  </div>
                  <div className="flex justify-center">
                    <img
                      src="/home/DigitalLed.png"
                      alt="Network System"
                      className="w-auto h-48 md:h-[300px] object-contain"
                      style={{
                        maxWidth: '400px',
                        pointerEvents: 'none'
                      }}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Features Section */}
      <section id="product" className="w-full py-12 md:py-16 my-4 md:my-8 px-3 md:px-4 overflow-x-hidden">
        <div className="max-w-[1400px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="flex items-start justify-start gap-4 md:gap-8 mb-8"
          >
            <h2 className="text-xl md:text-2xl font-bold text-black">
              Irrefutable Technology
            </h2>
            <div className="h-[2px] w-[100px] md:w-[200px] bg-gradient-to-l from-transparent to-gray-300 mt-4" />
          </motion.div>

          <div className="flex flex-col md:flex-row gap-8 mt-12 w-full">
            {/* Left Side - Image Container */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="w-full md:w-1/2 relative min-h-[300px] md:min-h-[600px] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100"
            >
              {/* Placeholder for your image - replace src with your actual image path */}
              <div className="absolute inset-0 flex items-center justify-center">
                <img
                  src="/home/Illustration.png"
                  alt="Irrefutable Technology"
                  className="w-full h-full object-cover"
                />
              </div>
            </motion.div>

            {/* Right Side - Feature Cards */}
            <div className="w-full md:w-1/2 grid grid-cols-1 gap-8">
              {/* Track Family Members Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow bg-white"
              >
                <h3 className="text-xl font-semibold mb-4 text-black">
                  Track every family member ever
                </h3>
                <p className="text-gray-600 mb-4">
                  Effortlessly monitor and celebrate each family member's journey
                  with our intuitive platform, ensuring every moment is cherished
                  and preserved.
                </p>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="text-lg">📊</span>
                    Profile creation portal for each family member
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🏛️</span>
                    Maintain a chronological timeline of each family member's
                    documents
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">📝</span>
                    Incorporate historical documents and records to enrich family
                    member profile
                  </li>
                </ul>
              </motion.div>

              {/* Organize Categories Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.4 }}
                className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow bg-white"
              >
                <h3 className="text-xl font-semibold mb-4 text-black">
                  Organize Family Members into Categories with AI
                </h3>
                <p className="text-gray-600 mb-4">
                  Leverage advanced AI to categorize and organize family members,
                  enhancing the accessibility and management of your shared
                  memories.
                </p>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🤖</span>
                    Automatically group family members based on relationships,
                    generations, or custom criteria using artificial intelligence
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🌳</span>
                    Generate interactive family trees and charts that reflect
                    AI-driven categorization
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">👥</span>
                    Family tree creation feature (relationship mapping)
                  </li>
                </ul>
              </motion.div>

              {/* Retain Legacy Card */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.6 }}
                className="p-6 rounded-lg border border-gray-200 hover:shadow-lg transition-shadow bg-white"
              >
                <h3 className="text-xl font-semibold mb-4 text-black">
                  Most Importantly, Retain the Legacy
                </h3>
                <p className="text-gray-600 mb-4">
                  Securely store and protect your family's history, ensuring that
                  future generations can understand and appreciate your cherished
                  moments.
                </p>
                <ul className="space-y-3 text-sm text-gray-600">
                  <li className="flex items-center gap-2">
                    <span className="text-lg">🔒</span>
                    Secure the immutability of family memories through blockchain
                    technology
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">📱</span>
                    Link photos, documents, and stories to a secure digital
                    archive accessible to authorized family members
                  </li>
                  <li className="flex items-center gap-2">
                    <span className="text-lg">📚</span>
                    Digitally store documentation of family histories and legacies
                    for future generations
                  </li>
                </ul>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      <section id="reason" className="w-full mx-auto px-4 py-16 bg-[#F5F5F5]">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16 text-black"
        >
          <h2 className="text-7xl font-bold mb-2">Manage the Kingdom</h2>
          <p className="text-gray-500 text-sm">
            "He will seek out the knowledge of the generations past, and will be
            concerned with those that are gone."
          </p>
          <p className="text-gray-400 text-2xl mt-2">In one place</p>
        </motion.div>

        {/* Main Content Area */}
        <div className="flex min-h-[400px] sm:min-h-[600px] gap-4 w-full">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{
              duration: 0.8,
              delay: 0.2,
              ease: "easeOut",
            }}
            className="flex-1 w-full max-w-[1400px] mx-auto p-2 sm:p-4"
          >
            <div className="relative w-full h-[300px] sm:h-[500px] flex items-center justify-center">
              <video
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
                className="w-full h-full object-cover rounded-lg"
                style={{
                  boxShadow: "0px 4px 20px rgba(0, 0, 0, 0.1)",
                  maxHeight: "500px",
                }}
                onError={(e) => {
                  console.error("Video failed to load:", e);
                  const target = e.target as HTMLVideoElement;
                  target.style.display = 'none';
                  const fallback = document.getElementById('video-fallback');
                  if (fallback) fallback.style.display = 'flex';
                }}
              >
                <source src="https://teal-artistic-bonobo-612.mypinata.cloud/files/bafybeida4so6z2ubgittevewjq7jo4wtfzfhcmhcumnp5ryxcgqrbraj4y?X-Algorithm=PINATA1&X-Date=1737075360&X-Expires=30&X-Method=GET&X-Signature=d59989d9b145d460a617e7c963b369bbdda11473fef3a4c9c81147715fd8ef79" type="video/mp4" />
                Your browser does not support the video tag.
              </video>
              {/* Fallback content */}
              <div 
                id="video-fallback"
                className="absolute inset-0 bg-gray-100 rounded-lg flex flex-col items-center justify-center"
                style={{ display: "none" }}
              >
                <p className="text-gray-600 mb-2">Video preview unavailable</p>
                <p className="text-sm text-gray-500">Please check your internet connection</p>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Footer Categories */}
        <div className="mt-6 md:mt-8 w-full overflow-x-hidden">
          <div className="flex flex-wrap justify-between items-center w-full max-w-[800px] mx-auto text-black relative px-3">
            {[
              "Valut",
              "Data Privacy & Control",
              "Personalization",
              "Collaboration & Engagement",
            ].map((tab) => (
              <div
                key={tab}
                className="text-center cursor-pointer relative w-[48%] sm:w-auto mb-4 sm:mb-0 px-2"
                onClick={() => setActiveTab(tab)}
              >
                <h3 className="font-semibold text-sm sm:text-base truncate">{tab}</h3>
                {activeTab === tab && (
                  <div className="absolute bottom-[-4px] left-0 w-full h-[2px] bg-black" />
                )}
              </div>
            ))}
            <div className="absolute bottom-[-4px] left-0 w-full h-[2px] bg-gray-300 opacity-30" />
          </div>

          <p className="text-gray-500 text-sm text-left mt-6 md:mt-8 max-w-[800px] mx-auto px-3">
            {tabContent[activeTab as keyof typeof tabContent]?.text}
          </p>

          <div className="flex justify-start mt-8 max-w-[800px] mx-auto">
            <button
              onClick={() => setIsOpen(true)}
              className="text-sm font-medium text-white transition-all duration-500 flex items-center gap-2 px-6 py-2.5 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
              style={{
                background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                border: '1px solid rgba(255, 255, 255, 0.08)',
              }}
            >
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
              <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                Get Started
              </span>
              <ArrowRight className="h-4 w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
            </button>
          </div>

          <footer className="max-w-[900px] mx-auto px-4 py-12 mt-12">
            <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl p-8 text-white">
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                  <h3 className="text-2xl font-bold mb-2">
                    {" "}
                    Radically Simplify Your Family History
                  </h3>
                  <p className="text-blue-100">
                    Preserve your family's memories for generations to come.
                  </p>
                </div>
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                  <DialogTrigger asChild>
                    <button className="bg-white text-blue-600 px-8 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors">
                      Get Started
                    </button>
                  </DialogTrigger>
                  <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                      <DialogTitle className="text-2xl font-bold">
                        Join the Beta Waitlist
                      </DialogTitle>
                      <DialogDescription className="text-gray-500 mt-2">
                        Be among the first to experience the future of family legacy
                        preservation. Get early access and help shape how future
                        generations connect with their roots.
                      </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                      <Input
                        type="email"
                        placeholder="Enter your email *"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        required
                        className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                      />
                      
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          type="text"
                          placeholder="Location (Optional)"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                        
                        <Input
                          type="tel"
                          placeholder="Phone (Optional)"
                          value={formData.phoneNumber}
                          onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all bg-transparent"
                        >
                          <option value="">Gender (Optional)</option>
                          <option value="male">Male</option>
                          <option value="female">Female</option>
                          <option value="other">Other</option>
                          <option value="prefer-not-to-say">Prefer not to say</option>
                        </select>

                        <Input
                          type="number"
                          placeholder="Age (Optional)"
                          min="0"
                          max="120"
                          value={formData.age}
                          onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                          className="w-full h-12 px-4 rounded-lg border border-gray-200 focus:border-black focus:ring-0 transition-all"
                        />
                      </div>

                      <button
                        type="submit"
                        className="w-full text-sm font-medium text-white transition-all duration-500 flex items-center justify-center gap-2 px-6 py-3 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                        style={{
                          background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                          boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                          border: '1px solid rgba(255, 255, 255, 0.08)',
                        }}
                      >
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                        <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                          Join Waitlist
                        </span>
                        <ArrowRight className="h-4 w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
                      </button>
                    </form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
          </footer>

          {/* <div className="flex flex-col items-center justify-center my-[130px] max-w-[800px] mx-auto text-center space-y-8">
              <h1 className="text-5xl font-bold text-black">
                Radically Simplify Your Family History
              </h1>

              <button
                className="text-base font-medium text-white transition-all duration-300 flex items-center gap-3 px-8 py-4 rounded-[10px] hover:shadow-lg transform hover:scale-[1.02] hover:gap-4"
                style={{
                  background: 'linear-gradient(to right, #1800FF, #B8B1FF)',
                  border: '1px solid rgba(0,0,0,0.1)',
                  backgroundSize: '120% 100%',
                  backgroundPosition: '0 0',
                  transition: 'all 0.3s ease-out',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.opacity = '0.9';
                  e.currentTarget.style.transform = 'scale(1.02)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.opacity = '1';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                Save Your Lineage
                <ArrowRight className="h-5 w-5 transition-all duration-300" />
              </button>
          </div> */}
        </div>
      </section>

      {/* Articles Section - Mobile Optimization */}
      <section id="articles" className="w-full py-16 md:py-24 px-3 md:px-4 overflow-x-hidden">
        <div className="max-w-[1400px] mx-auto">
          {/* Header */}
          <div className="text-left mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-black mb-3">
              Stay up to date
            </h2>
            <p className="text-gray-500 text-sm md:text-base">The Future depends on the past</p>
          </div>

          {/* Articles Container - Now in horizontal format */}
          <div className="flex flex-col md:flex-row gap-6 md:gap-8">
            {/* Article 1 */}
            <div className="flex-1">
              <div className="group relative overflow-hidden rounded-xl md:rounded-2xl border border-gray-200 bg-white p-1 transition-all hover:shadow-lg mb-4">
                <div className="aspect-[4/3] overflow-hidden rounded-lg md:rounded-xl">
                  <img
                    src="/home/WomenSave.png"
                    alt="Memories That Last for Generations"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="p-3 md:p-4">
                <h3 className="text-lg md:text-xl font-semibold text-black mb-2 md:mb-3">
                  Memories That Last for Generations
                </h3>
                <p className="text-gray-600 text-sm md:text-base mb-4">
                  Secure your cherished moments on the blockchain for future
                  generations to cherish.
                </p>
                <Link
                  href="/NewPillars.png"
                  className="text-sm max-w-[145px] font-medium text-white transition-all duration-500 flex items-center gap-2 px-4 py-2 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                    boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                  <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                    Read More
                  </span>
                  <ArrowRight className="h-3 w-3 md:h-4 md:w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>

            {/* You can add more articles here in the same format */}
            {/* Article 2 */}
            <div className="flex-1">
              <div className="group relative overflow-hidden rounded-xl md:rounded-2xl border border-gray-200 bg-white p-1 transition-all hover:shadow-lg mb-4">
                <div className="aspect-[4/3] overflow-hidden rounded-lg md:rounded-xl">
                  <img
                    src="/home/NewPillars.png"
                    alt="Digital Family Archives"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
              </div>
              <div className="p-3 md:p-4">
                <h3 className="text-lg md:text-xl font-semibold text-black mb-2 md:mb-3">
                  Digital Family Archives
                </h3>
                <p className="text-gray-600 text-sm md:text-base mb-4">
                  Create and maintain digital archives that preserve your family's legacy
                  for future generations.
                </p>
                <Link
                  href="/buildingANewWorldOrder"
                  className="text-sm max-w-[145px] font-medium text-white transition-all duration-500 flex items-center gap-2 px-4 py-2 rounded-full relative overflow-hidden group transform hover:scale-[1.02]"
                  style={{
                    background: 'linear-gradient(135deg, rgba(88, 82, 245, 0.95), rgba(123, 97, 255, 0.95))',
                    boxShadow: '0 2px 20px rgba(123, 97, 255, 0.15), inset 0 1px 0 rgba(255, 255, 255, 0.1)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(120,119,198,0.3),transparent_60%)]" />
                  <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_60%)]" />
                  <span className="relative z-10 bg-gradient-to-b from-white to-[#FCFCFC] bg-clip-text text-transparent font-medium">
                    Read More
                  </span>
                  <ArrowRight className="h-3 w-3 md:h-4 md:w-4 relative z-10 text-white transition-transform duration-500 group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      

      {/* Footer - Mobile Optimization */}
      {/* <footer className="max-w-[900px] mx-auto px-3 md:px-4 py-8 md:py-12 mt-8 md:mt-12">
        <div className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl md:rounded-2xl p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 md:gap-6">
            <div className="text-center md:text-left">
              <h3 className="text-xl md:text-2xl font-bold mb-2">
                Radically Simplify Your Family History
              </h3>
              <p className="text-blue-100 text-sm md:text-base">
                Preserve your family's memories for generations to come.
              </p>
            </div>
            <Dialog open={isOpen} onOpenChange={setIsOpen}>
              <DialogTrigger asChild>
                <button className="w-full md:w-auto bg-white text-blue-600 px-6 md:px-8 py-2.5 md:py-3 rounded-xl font-semibold hover:bg-blue-50 transition-colors text-sm md:text-base">
                  Get Started
                </button>
              </DialogTrigger>
            </Dialog>
          </div>
        </div>
      </footer> */}

      <FooterWrapper />

      {/* <section id="getstarted">
        <GetStarted />
      </section> */}
      {/* <section id="getstarted">
        <SalesVideo />
      </section>
      <section id="pricing">
        <Pricing />
      </section> */}
    </>
  );
}
