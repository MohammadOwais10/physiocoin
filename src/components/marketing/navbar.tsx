"use client";
import { NAV_LINKS } from "@/constants/links";
import Link from "next/link";
import Wrapper from "../global/wrapper";
import CommonButton from "../ui/CommonButton";
import { useAuth } from "@/context/AuthContext";
import AnimatedBorderTrail from "../borderanimation";
import { useRouter } from "next/navigation";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import Image from "next/image";

const Navbar = () => {
  const router = useRouter();
  const { isAuthenticated } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  return (
    <header className="fixed top-0 w-full bg-black/10 backdrop-blur-lg shadow-2xl shadow-black/20 z-50">
      <Wrapper className="h-full">
        <div className="flex items-center justify-between h-full py-4">
          {/* Logo */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="relative w-10 h-10 rounded-full  flex items-center justify-center shadow-lg shadow-green-500/30 group-hover:shadow-green-500/50 transition-all duration-300">
                <Image src="/images/home/logo.png" alt="Logo" width={50} height={50} />
              </div>
              <span className=" text-2xl font-bold tracking-wide">
                Physio Coin
              </span>
            </Link>
          </div>

          {/* Desktop Navigation - Left */}
          <nav className="hidden lg:flex items-center gap-8">
            {NAV_LINKS.map((link, index) => (
              <Link
                key={index}
                href={link.href}
                target={link.target}
                className="text-white/80 hover:text-green-400 transition-colors duration-200 text-sm font-medium"
              >
                {link.name}
              </Link>
            ))}
          </nav>

          {/* Desktop Navigation - Right */}
          <div className="hidden lg:flex items-center gap-4">
            {/* ICO Button */}
              <CommonButton
                onClick={() => router.push("/ico")}
                title="ICO"
                width="100px"
                transparent={true}
              />
            {!isAuthenticated ? (
              <AnimatedBorderTrail
                trailSize="sm"
                className="hover:scale-105 transition-transform"
                trailColor="#33f92f"
              >
                <CommonButton
                  onClick={() => router.push("/login")}
                  title="Login"
                  width="175px"
                />
              </AnimatedBorderTrail>
            ) : (
              <CommonButton
                onClick={() => router.push("/dashboard")}
                title="Dashboard"
                width="120px"
              />
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="lg:hidden text-white hover:text-green-400 transition-colors"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="lg:hidden absolute top-full left-0 w-full h-screen bg-black backdrop-blur-3xl border-b border-white/20 shadow-2xl shadow-black/30">
            <div className="container py-6">
              <nav className="flex flex-col gap-4 mb-6">
                {NAV_LINKS.map((link, index) => (
                  <Link
                    key={index}
                    href={link.href}
                    target={link.target}
                    className="text-white/80 hover:text-green-400 transition-colors duration-200 text-sm font-medium py-2"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                ))}
              </nav>

              {/* Mobile Authentication */}
              <div className="flex flex-col gap-3">
                {/* ICO Button */}
                <CommonButton
                  onClick={() => {
                    router.push("/ico");
                    setIsMobileMenuOpen(false);
                  }}
                  title="ICO"
                  width="170px"
                />
                
                {!isAuthenticated ? (
                  <CommonButton
                    onClick={() => {
                      router.push("/login");
                      setIsMobileMenuOpen(false);
                    }}
                    title="Login"
                    width="170px"
                  />
                ) : (
                  <CommonButton
                    onClick={() => {
                      router.push("/dashboard");
                      setIsMobileMenuOpen(false);
                    }}
                    title="Dashboard"
                    width="170px"
                  />
                )}
              </div>
            </div>
          </div>
        )}
      </Wrapper>
    </header>
  );
};

export default Navbar;
