"use client";

import dynamic from "next/dynamic";
import CommonButton from "../ui/CommonButton";
import { useRouter } from "next/navigation";

const FloatingLines = dynamic(
  () => import("@/components/common/floating-lines").then((m) => ({ default: m.FloatingLines })),
  { ssr: false }
);

export function HeroSection() {
  const router = useRouter();
  return (
    <div className="relative w-full h-screen">
      <FloatingLines
        linesGradient={["#33f92f", "#232a43", "#6e6026"]}
        animationSpeed={1}
        interactive
        bendRadius={5}
        bendStrength={-0.5}
        mouseDamping={0.05}
        parallax
        parallaxStrength={0.2}
      />
      <div className="absolute inset-0 z-10 flex items-center justify-center overflow-x-hidden">
        <div className="w-full px-6">
          <div className="relative mx-auto flex max-w-7xl flex-col items-center justify-center text-center">
            <div className="space-y-8">
              <h1 className="font-serif max-w-4xl text-balance text-4xl font-semibold text-white sm:text-5xl md:text-6xl lg:text-7xl">
                Physio Coin is a next-generation digital asset.
              </h1>

              <p className="mx-auto max-w-3xl text-balance text-lg text-white/90 sm:text-xl">
                Built to redefine how value moves in the modern world. Designed on a high-performance blockchain network, Physio Coin focuses on speed, affordability, security, and real-world usability.             </p>

              <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
                <CommonButton title="Explore" width="140px" onClick={() => window.location.href = "#investment-packages"} />
               <CommonButton title="Buy Token" width="140px" transparent={true} onClick={() => router.push("/ico")} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}