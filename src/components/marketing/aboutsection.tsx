import { Button } from "@/components/ui/button";
import CommonButton from "../ui/CommonButton";
import Link from "next/link";

export default function AboutSection({ id }: { id: string }) {

  return (
    <main
      id={id}
      className=" text-white relative overflow-hidden pt-10 md:py-16"
    >
      {/* Background dots pattern */}
      <div className="absolute hidden md:flex  inset-0 bg-[radial-gradient(circle,_#ffffff15_1px,_transparent_1px)] bg-[length:24px_24px]"></div>

      <div className="max-w-6xl mx-auto px-4  relative">
        {/* Header Section */}
        <div className="text-left sm:text-center  mb-20">
          <h1
            data-aos="fade-right"
            className="text-[30px] leading-[30px] md:leading-[60px] md:text-[60px] font-bold tracking-wider bg-clip-text"
          >
            PHYSIO COIN
          </h1>
          <h2
            data-aos="fade-right"
            className="text-[25px] md:text-[35px] font-semibold text-green-500"
          >
            Redefining Digital Finance
          </h2>
          <p
            data-aos="fade-right"
            className="text-[18px] md:text-[24px] text-white max-w-[900px] mx-auto mb-[20px]"
          >
            With a fixed supply of 710 million tokens, Physio Coin is structured to maintain long-term sustainability while supporting ecosystem growth.
          </p>
          <p
            data-aos="fade-right"
            className="text-[16px] md:text-[20px] text-gray-300 max-w-[900px] mx-auto mb-[20px]"
          >
            Physio Coin is a next-generation digital asset built to redefine how value moves in the modern world. Designed on a high-performance blockchain network, Physio Coin focuses on speed, affordability, security, and real-world usability.
          </p>

          {/* CTA Buttons */}
          <div data-aos="fade-right" className="flex justify-center gap-1 md:gap-4 ">
            <Link href={"/BusinessPlanPhysioCoin.pdf"} target="_blank">
              <CommonButton title="White Paper" width="176px" />
            </Link>

            <Link href={"/BusinessPlanPhysioCoin.pdf"} target="_blank">
              <Button
                variant="outline"
                className="bg-transparent border-2 border-green-600 text-green-500 hover:bg-green-900/20 px-8 py-6 text-lg rounded-full"
              >
                Light Paper
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
