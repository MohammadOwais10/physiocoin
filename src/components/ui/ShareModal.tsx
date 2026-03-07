"use client";
import * as React from "react";
import {
  Dialog,
  DialogContent,
} from "@/components/ui/dialog";
import Link from "next/link";
import { Share2, X } from "lucide-react";
import {
  FacebookIcon,
  FacebookShareButton,
  LinkedinIcon,
  LinkedinShareButton,
  TelegramIcon,
  TelegramShareButton,
  TwitterShareButton,
  WhatsappIcon,
  WhatsappShareButton,
  XIcon,
} from "react-share";
import AddressCopy from "./addressCopy";
import Image from "next/image";

export default function ShareModal({ referLink }: { referLink: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <button onClick={() => setOpen(true)} className="cursor-pointer">
        <Share2 size={40} />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="bg-black border border-emerald-500 rounded-5xl max-w-md">
          <button
            onClick={() => setOpen(false)}
            className="absolute right-4 top-4 text-white"
          >
            <X size={20} />
          </button>

          <div className="text-center px-4 pt-2">
            <h2 className="text-emerald-500 text-xl font-semibold max-sm:text-base">
              Earn Coin by referring your friends and community!
            </h2>
            <p className="text-white mt-2 text-sm">
              Share your unique link below and receive{" "}
              <Link href="" className="text-emerald-500 no-underline">rewards</Link>
              {" "}of all transactions realized with your link{" "}
              <Link href="" className="text-emerald-500 no-underline">instantly</Link>!
            </p>
          </div>

          <div className="flex justify-center my-4">
            <div
              className="inline-flex justify-center rounded-[30px] px-[10px] py-[10px] border border-emerald-500/10 bg-gradient-to-br from-emerald-500/30 to-emerald-600"
            
            >
              <AddressCopy
                textColor="#000 !important"
                text={referLink}
                addresstext="Refer"
                hrefLink=""
              />
            </div>
          </div>

          <div className="flex gap-[10px] justify-center flex-wrap pb-4 px-8">
            <TwitterShareButton url={referLink}>
              <XIcon size={32} round />
            </TwitterShareButton>
            <WhatsappShareButton url={referLink}>
              <WhatsappIcon size={32} round />
            </WhatsappShareButton>
            <FacebookShareButton url={referLink}>
              <FacebookIcon size={32} round />
            </FacebookShareButton>
            <LinkedinShareButton url={referLink}>
              <LinkedinIcon size={32} round />
            </LinkedinShareButton>
            <TelegramShareButton url={referLink}>
              <TelegramIcon size={32} round />
            </TelegramShareButton>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
