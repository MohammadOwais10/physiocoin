import React from 'react'
import Image from 'next/image'
import "./circular.css"

export default function CircularRotation() {
  return (
    <div>
      <div className="solar-system">
  <div id="sun">
    {/* Static image — the animated GIF decoded 60fps causes CPU hang when combined with 6 CSS animations */}
    <Image
      src="/images/tokenomics/tokengif.gif"
      width={200}
      height={200}
      alt="Physio Coin Token"
      unoptimized
      loading="lazy"
      style={{ width: "100%", height: "100%", borderRadius: "50%" }}
    />
  </div>

  <div className="orbit mercury-orbit"></div>
  <div className="mercury-spin">
    <div id="mercury">
      <Image src="/icons/avalanche.png" width={40} height={40} alt="Avalanche" />
    </div>
  </div>

  <div className="orbit venus-orbit"></div>
  <div className="venus-spin">
    <div id="venus">
      <Image src="/icons/binance.png" width={40} height={40} alt="Binance" />
    </div>
  </div>

  <div className="orbit earth-orbit"></div>
  <div className="earth-spin">
    <div className="orbit moon-orbit"></div>
    <div className="moon-spin">
      <div id="moon">
        <Image src="/icons/bitcoin.png" width={40} height={40} alt="Bitcoin" />
      </div>
    </div>
    <div id="earth" style={{ position: 'absolute', top: 0, left: '50%' }}>
      <Image src="/icons/optimism.png" width={40} height={40} alt="Optimism" />
    </div>
  </div>

  <div className="orbit mars-orbit"></div>
  <div className="mars-spin">
    <div id="mars">
      <Image src="/icons/ethereum.png" width={40} height={40} alt="Ethereum" />
    </div>
  </div>

  <div className="orbit mars-orbitPol"></div>
  <div className="mars-spin1">
    <div id="mars1">
      <Image src="/icons/polygon.png" width={40} height={40} alt="Polygon" />
    </div>
  </div>

</div>
    </div>
  )
}
