"use client"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import { FaGoogle, FaDiscord } from "react-icons/fa"
import Link from "next/link"
import { signIn, signOut } from "next-auth/react";

export default function SignIn() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center relative">
      {/* Background Video with Overlay */}
      <div className="absolute top-0 left-0 w-full h-full bg-black/50 -z-10" /> {/* Dark overlay */}
      <video 
        autoPlay 
        loop 
        muted 
        className="absolute top-0 left-0 w-full h-full object-cover -z-20 pointer-events-none"
        src="https://teal-artistic-bonobo-612.mypinata.cloud/ipfs/QmYNtH2w5TCkyg3YgcMy5hNGJRxcVCdRfTRxcALeAykhit"
      />

      <div className="w-full max-w-md space-y-6 p-4">


        <div className = "flex flex-col gap-2"> 


        <div className="flex  justify-start items-center  gap-2">
          <Image
            src="/assets/productlogo.svg" // Make sure to add your logo
            alt="InvoiceMagi"
            width={24}
            height={24}
            // className="dark:invert"
          />

          invoicemagi

          
        </div>


        <span className ="text-neutral-400 text-sm">
          feels like magic
        </span>
          
        </div>
        {/* Logo Section */}
      



        <div className="w-full h-[0.5px] !pt-0 !mt-4 !mb-0 bg-neutral-700" />

        {/* Title */}
        <div className="text-left mb-4">
          <h2 className="text-2xl font-semibold text-white">
            Sign in to invoicemagi
          </h2>
        </div>

        {/* Auth Buttons */}
        <div className="space-y-4">
          <Button 
            variant="outline" 
            className="w-full bg-neutral-800/50 text-white border-neutral-700 hover:bg-neutral-800 hover:border-neutral-600 space-x-2"
            onClick={() => {signIn("google")}}
          >
            <FaGoogle className="w-5 h-5" />
            <span>Sign in with Google</span>
          </Button>

          {/* <Button 
            variant="outline" 
            className="w-full bg-neutral-800/50 text-white border-neutral-700 hover:bg-neutral-800 hover:border-neutral-600 space-x-2"
          >
            <FaDiscord className="w-5 h-5" />
            <span>Sign in with Discord</span>
          </Button> */}
        </div>

        {/* Terms Text */}
        <p className="text-sm text-left text-neutral-400 mt-8">
          By signing up, you agree to the{" "}
          <Link href="/terms" className="text-white hover:underline">
            Terms of Service
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="text-white hover:underline">
            Privacy Policy
          </Link>
        </p>
      </div>
    </div>
  )
}