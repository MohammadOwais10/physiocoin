import type { Address } from "viem";

/** Token selection state used in the buy widget */
export interface SelectedToken {
  tokenname: string;
  id?: string;
  imgurl?: string;
  address: Address;
}

/** Trade order row from live orders / order history API */
export interface TradeOrder {
  symbol: string;
  timestamp: string;
  lastUpdateTime: string;
  price: number;
  lastPrice: number;
  order_type: string;
  status: string;
  pnl: number;
  pnlHigh: number;
  pnlLow: number;
  pnlPercentage: number;
  quantity: number;
}
