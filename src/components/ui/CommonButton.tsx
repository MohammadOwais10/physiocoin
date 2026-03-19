"use client";
import React from "react";

export default function CommonButton({
  title,
  width,
  onClick,
  disabled,
  scale,
  transparent = false,
}: {
  title: string;
  width?: string;
  onClick?: () => void;
  disabled?: boolean;
  scale?: number;
  transparent?: boolean;
}) {


  // "#33f92f", "#232a43", "#6e6026"
  const defaultBg =
    "linear-gradient(90deg, #33f92f , #049f00 )";
  const disabledBg = "#A0A0A0"; // You can change this to match your theme

  return (
    <button
      disabled={disabled}
      onClick={() => {
        if (onClick && !disabled) {
          onClick();
        }
      }}
      style={{
        background: disabled ? disabledBg : transparent ? undefined : defaultBg,
        width: width ? width : "100%",
        overflow: "hidden",
        cursor: disabled ? "not-allowed" : "pointer",
      }}
      className={`
        rounded-[40px] h-[45px] text-white text-center text-[20px] px-1 
        flex justify-center items-center 
        transition-all duration-300 ease-in-out transform 
        whitespace-nowrap
        ${!disabled ? `hover:scale-${scale ?? 105}` : ""}
        ${transparent ? "bg-green-600/10 border border-green-500 text-green-600" : ""}
      `}
    >
      <p>{title}</p>
    </button>
  );
}
