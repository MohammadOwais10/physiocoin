"use client";

import { Card, CardContent } from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function FAQSection() {
  const faqs = [
    {
      question: "What is Physio Coin?",
      answer: "Physio Coin is a next-generation digital asset built on a high-performance blockchain network, focusing on speed, affordability, security, and real-world usability."
    },
    {
      question: "How can I purchase Physio Coin?",
      answer: "You can purchase Physio Coin through our ICO platform using various cryptocurrencies including BNB, USDT, and other supported tokens."
    },
    {
      question: "What is the total supply of Physio Coin?",
      answer: "Physio Coin has a fixed supply of 710 million tokens, ensuring long-term sustainability and value preservation."
    },
    {
      question: "Is Physio Coin secure?",
      answer: "Yes, Physio Coin is built with enterprise-grade security, featuring audited smart contracts and advanced encryption protocols."
    },
    {
      question: "What are the future plans for Physio Coin?",
      answer: "Our roadmap includes exchange listings, partnerships, ecosystem development, and continuous technological improvements."
    }
  ];

  return (
    <section id="faqs" className="py-10 md:py-20">
      <div className="container">
        <div className="text-center">
          <h2 className="text-white mb-4 text-3xl font-bold md:text-5xl">
            Frequently Asked Questions
          </h2>
          <p className="mx-auto mb-12 max-w-2xl text-gray-300">
            Find answers to common questions about Physio Coin and our ecosystem.
          </p>
        </div>

        <div className="mx-auto max-w-4xl">
          <Card className="card-dark border-white/10 bg-black/40 backdrop-blur-sm">
            <CardContent className="p-6">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, index) => (
                  <AccordionItem key={index} value={`item-${index}`} className="border-white/10">
                    <AccordionTrigger className="text-left text-white hover:text-green-400">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-gray-300">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
}
