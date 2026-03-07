"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Star, TrendingUp, Shield, Zap } from "lucide-react";

export function FeaturedInSection({ id }: { id?: string }) {
  const features = [
    {
      icon: Star,
      title: "Premium Quality",
      description: "Built with the highest standards of security and performance"
    },
    {
      icon: TrendingUp,
      title: "Growth Potential",
      description: "Designed for long-term value appreciation and ecosystem growth"
    },
    {
      icon: Shield,
      title: "Secure & Reliable",
      description: "Enterprise-grade security with audited smart contracts"
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description: "High-performance blockchain with instant transactions"
    }
  ];

  return (
    <section id="features" className="py-16 md:py-24">
      <div className="container">
        <div className="text-center">
          <h2 className="text-white mb-4 text-3xl font-bold md:text-5xl">
            Why Choose Physio Coin?
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-white font-medium">
            Experience the future of digital finance with our cutting-edge features and innovative technology.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, index) => (
            <Card key={index} className="card-dark border-white/10 bg-black/40 backdrop-blur-sm">
              <CardContent className="flex flex-col items-center p-6 text-center">
                <div className="mb-4 rounded-full bg-green-500/20 p-3">
                  <feature.icon className="h-6 w-6 text-green-400" />
                </div>
                <h3 className="mb-2 text-xl font-semibold text-white">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-300">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
