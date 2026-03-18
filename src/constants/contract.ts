import { IcoABI } from "@/app/ABI/IcoABI";
import { TokenABI } from "@/app/ABI/TokenSupply";
export const TokenContractAddress = "0xDA98175212A36fCA1B713827Ec192E5FbBc1F5bE"; 
export const ICOContractAddress ="0x57Fd7F22161C693BC1F93c3390e8221966038228"

  export const iocConfig = {
    address: ICOContractAddress as `0x${string}`,
    abi: IcoABI,
  };

  export const tokenConfig = {
    address: TokenContractAddress as `0x${string}`,
    abi: TokenABI,
  };
  