import { LayoutDashboard, TrendingUp, Coins, Users, User, ArrowDownToLine, GitBranch, Wallet, Gift, Shield } from "lucide-react";

export const NAV_LINKS = [
    {
        name: "Home",
        href: "/#home",
         target:'_self'

    },
    {
        name: "About Us",
        href: "/#about",
         target:'_self'
    },
   {
        name: "ROADMAP",
        href: "/#roadmap",
         target:'_self'
    },
    {
        name: "TOKENOMICS",
        href: "/#tokenomics",
         target:'_self'
    },
    {
        name: "FAQS",
        href: "/#faqs",
         target:'_self'
    },

];

export const menuItems = [
    {
      name: "Dashboard",
      icon: LayoutDashboard,
      href: "/dashboard",
    },
    {
      name: "Packages",
      icon: Coins,
      href: "/dashboard/packages",
    },
    {
      name: "Staking",
      icon: Shield,
      href: "/dashboard/staking",
    },
    {
      name: "Earning",
      icon: TrendingUp,
      href: "/dashboard/earning",
    },
    {
      name: "Referral",
      icon: Users,
      href: "/dashboard/referral",
    },
    {
      name: "Binary Tree",
      icon: GitBranch,
      href: "/dashboard/tree",
    },
    // {
    //   name: "PHYC Token",
    //   icon: Wallet,
    //   href: "/dashboard/phy",
    // },
    {
      name: "Withdraw",
      icon: ArrowDownToLine,
      href: "/dashboard/withdraw",
    },
    {
      name: "Gift",
      icon: Gift,
      href: "/dashboard/gift",
    },
    {
      name: "Profile",
      icon: User,
      href: "/dashboard/profile",
    },
  ];

