"use client";

import dynamic from "next/dynamic";

const TokenomicsPage = dynamic(() => import("./tokenomics"), {
  ssr: false,
  loading: () => <div className="h-[400px] w-full animate-pulse bg-[#15171C] rounded-xl" />,
});

export default function TokenomicsLazy({ id }: { id?: string }) {
  return <TokenomicsPage id={id ?? ""} />;
}
