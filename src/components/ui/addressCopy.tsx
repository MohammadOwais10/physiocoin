"use client"
import copy from 'clipboard-copy';
import Link from "next/link";
import { Copy } from "lucide-react";
import React, { useState } from "react";
import { toast } from "sonner";

interface AddressCopyProps {
  text: string;
  textColor?: string;
  addresstext: string;
  hrefLink: string;
}

const AddressCopy = ({ text, textColor, addresstext, hrefLink }: AddressCopyProps) => {
  const handleCopy = () => {
    copy(text);
    toast.success("Address copied");
  };

  return (
    <div className="flex items-center gap-[10px] justify-center rounded-[8px]">
      <Link
        href={hrefLink}
        className="no-underline font-medium text-[17px] text-white max-sm:text-[13px]"
        style={textColor ? { color: textColor } : undefined}
      >
        {addresstext}
      </Link>
      <button onClick={handleCopy} className="cursor-pointer">
        <Copy color="#fff" size={16} />
      </button>
    </div>
  );
};

export default AddressCopy;
