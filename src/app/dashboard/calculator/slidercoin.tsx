"use client";
import { useState } from "react";
import { Slider } from "@/components/ui/slider";

const Slidercoin = ({ setValue }: { setValue: (v: number[]) => void }) => {
  const [valueTop, setValueTop] = useState<number[]>([0.01]);

  const handleChange = (newValue: number[]) => {
    setValueTop(newValue);
    setValue(newValue);
  };

  return (
    <div className="mt-8">
      <div className="flex justify-between items-center gap-4 mb-4">
        <Slider
          value={valueTop}
          onValueChange={handleChange}
          min={0.01}
          step={0.001}
          max={10}
          className="w-full"
        />
      </div>
      <div className="text-center">
        <p className="text-white">
          Move the slider to see how much your coin will be worth at different
          price targets!
        </p>
      </div>
    </div>
  );
};

export default Slidercoin;
