
import Image from "next/image";
import BackToTopButton from "../ui/BackToTopButton";
import SocialLinks from "../ui/SocialLinks";


const Footer = () => {
    return (
      <div className="w-full bg-gradient-to-b from-black via-green-800/40 to-black relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0 bg-[url('/images/bg/bg3.jpg')] bg-cover bg-center bg-no-repeat"></div>
        </div>
        
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
        
        <footer className="relative z-10">
          {/* Main Footer Content */}
          <div className="max-w-7xl mx-auto px-6 lg:px-8 pt-20 pb-12">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12 mb-16">
              
              {/* Brand Section */}
              <div className="space-y-6">
                <div className="flex items-center space-x-3">
                 <Image src="/images/home/logo.png" alt="PhysioCoin" width={60} height={60} />
                  <h3 className="text-2xl font-bold text-white md:text-4xl">PhysioCoin</h3>
                </div>
                <p className="text-gray-400 leading-relaxed">
                  Revolutionizing healthcare through blockchain technology. Join us in creating a decentralized future for physiotherapy services.
                </p>
              </div>

              {/* Quick Links */}
              <div className="space-y-6">
                <h4 className="text-lg font-semibold text-white mb-6">Quick Links</h4>
                <ul className="space-y-3">
                  <li><a href="/#about" className="text-gray-400 hover:text-green-400 transition-colors duration-300">About Us</a></li>
                  <li><a href="/#tokenomics" className="text-gray-400 hover:text-green-400 transition-colors duration-300">Tokenomics</a></li>
                  <li><a href="#" className="text-gray-400 hover:text-green-400 transition-colors duration-300">Investment Plans</a></li>
                  <li><a href="/BusinessPlanPhysioCoin.pdf" target="_blank" className="text-gray-400 hover:text-green-400 transition-colors duration-300">Whitepaper</a></li>
                  <li><a href="/#roadmap" className="text-gray-400 hover:text-green-400 transition-colors duration-300">Roadmap</a></li>
                </ul>
              </div>

              {/* Social Media */}
              <div className="space-y-6">
                <h4 className="text-lg font-semibold text-white mb-6">Social Media</h4>
                <div className="text-center">
                  <SocialLinks />
                </div>
              </div>

                          </div>

            {/* Divider */}
            <div className="border-t border-gray-800 mb-8"></div>

            {/* Bottom Footer */}
            <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
              <div className="text-center md:text-left">
                <p className="text-gray-400 text-sm">
                  © 2026 PhysioCoin. All rights reserved.
                </p>
                <p className="text-gray-500 text-xs mt-1">
                  Empowering healthcare through blockchain innovation
                </p>
              </div>
              
              <div className="flex items-center space-x-6">

                <BackToTopButton />
              </div>
            </div>
          </div>
        </footer>
      </div>
    )
};

export default Footer
