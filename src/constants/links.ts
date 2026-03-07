import { Target, LayoutDashboard, Calculator, TrendingUp, Coins, Users, User } from "lucide-react";

export const NAV_LINKS = [
    {
        name: "Home",
        href: "/#home",
         target:'_self'

    },
    {
        name: "About Us",
        href: "#about",
         target:'_self'
    },

    {
        name: "TOKENOMICS",
        href: "/#tokenomics",
         target:'_self'
    },
    {
        name: "ROADMAP",
        href: "/#roadmap",
         target:'_self'
    },

    {
        name: "FAQS",
        href: "#faqs",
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
        name: "Calculator",
        icon: Calculator,
        href: "/dashboard/calculator",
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
      name: "Profile",
      icon: User,
      href: "/dashboard/profile",
    },
  ];

