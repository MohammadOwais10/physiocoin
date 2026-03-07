import React from "react";



interface PhaseInfo {
  saleRateChangeInDuration?: bigint | number;
  startAt?: bigint | number;
  endAt?: bigint | number;
}

const PhaseDisplay = ({ phaseData, tokenPrice }: { phaseData: PhaseInfo; tokenPrice: number }) => {


  const totalPhases = 20;
  const saleRateChangeInDuration = Number(phaseData?.saleRateChangeInDuration); // Assuming it's in seconds
  const startTimestamp = Number(phaseData?.startAt); 
  const endTimestamp = Number(phaseData?.endAt); 
  const now = Math.floor(Date.now() / 1000); // Current time in seconds

  if (now < startTimestamp) {
    return <p className="text-white">Sale hasn't started yet.</p>;
  }

  if (now >= endTimestamp) {
    return <p className="text-white">Sale has ended.</p>;
  }

  const elapsedPhases = Math.floor((now - startTimestamp) / saleRateChangeInDuration);
  const currentPhase = Math.min(elapsedPhases + 1, totalPhases);

  
  const nextPhaseInSeconds = saleRateChangeInDuration - ((now - startTimestamp) % saleRateChangeInDuration);
  const nextPhaseInDays = Math.floor(nextPhaseInSeconds / (60 * 60 * 24));

  return (
    <div className="flex flex-col gap-4">
      {currentPhase <= totalPhases && (
        <div className="flex justify-between">
          {/* Current Phase */}
          <div>
            <h1 data-aos="fade-right" className="text-[14px] md:text-[18px] font-bold text-center text-white">
              Phase {currentPhase}/{totalPhases}
            </h1>
            <p className="text-[12px] md:text-[14px] text-white">{Number(tokenPrice).toFixed(4)} USDT</p>
          </div>

          {/* Next Phase Timer */}
          <div>
            <h1 data-aos="fade-right" className="text-[14px] md:text-[18px] font-bold text-center text-white">
            BUY NOW  
            </h1>
          </div>

          {/* Next Phase Price */}
          {currentPhase < totalPhases && (
            <div>
              <h1 data-aos="fade-right" className="text-[14px] md:text-[18px] font-bold text-center text-white">
                Next Phase {currentPhase + 1}
              </h1>
              <p className="text-[12px] md:text-[14px] text-white">{Number(Number(tokenPrice)+0.001).toFixed(4)} USDT</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default PhaseDisplay;
