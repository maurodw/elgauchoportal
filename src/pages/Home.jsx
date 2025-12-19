import React, { useState } from "react";
import { motion } from "framer-motion";
import { Link, ArrowRight, Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Logo from "@/components/group/Logo";
import { createPageUrl } from "@/utils";

export default function Home() {
  const navigate = useNavigate();
  const [token, setToken] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (token.trim()) {
      setIsLoading(true);
      navigate(createPageUrl(`GroupOrderEditor/${token.trim().toUpperCase()}`));
    }
  };
  return (
    <div className="min-h-screen bg-[#0F0F0F] flex flex-col">
      {/* Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-[#C5AA53]/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-[#C5AA53]/3 blur-[100px] rounded-full" />
      </div>

      {/* Content */}
      <div className="relative flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <Logo size="large" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-center max-w-lg"
        >
          <div className="w-16 h-16 rounded-full bg-[#C5AA53]/10 flex items-center justify-center mx-auto mb-6">
            <Link className="w-8 h-8 text-[#C5AA53]" />
          </div>
          
          <h2 className="text-2xl font-bold text-[#F7F3E8] mb-4">
            Welkom bij El Gaucho Groepsbestellingen
          </h2>
          
          <p className="text-[#B9B3A7] mb-6">
            Je ontvangt een unieke link van de organisator om je menuvoorkeuren in te vullen 
            voor jullie groepsreservering.
          </p>

          <div className="space-y-6">
            <div className="bg-[#1B1B1B] rounded-2xl p-6 border border-[#C5AA53]/10 text-left">
              <h3 className="text-sm font-semibold text-[#C5AA53] mb-3">Hoe werkt het?</h3>
              <ol className="space-y-2 text-sm text-[#B9B3A7]">
                <li className="flex gap-3">
                  <span className="text-[#C5AA53] font-bold">1.</span>
                  <span>Ontvang de gedeelde link van je organisator</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#C5AA53] font-bold">2.</span>
                  <span>Open de link en vul je persoonlijke menuvoorkeuren in</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#C5AA53] font-bold">3.</span>
                  <span>Wijzigingen zijn mogelijk tot 24 uur voor jullie reservering</span>
                </li>
                <li className="flex gap-3">
                  <span className="text-[#C5AA53] font-bold">4.</span>
                  <span>Geniet van een perfecte groepsavond bij El Gaucho</span>
                </li>
              </ol>
            </div>

            <div className="bg-[#1B1B1B] rounded-2xl p-6 border border-[#C5AA53]/10">
              <p className="text-sm text-[#B9B3A7] mb-4">
                Heb je alleen de Groepsbestelling ID? Vul deze hieronder in:
              </p>
              <form onSubmit={handleSubmit} className="space-y-3">
                <Input
                  value={token}
                  onChange={(e) => setToken(e.target.value.toUpperCase())}
                  placeholder="bijv. EG-7K2P9Q4M1A"
                  className="h-12 bg-[#0F0F0F] border-2 border-[#C5AA53]/20 text-[#F7F3E8] text-center font-mono rounded-xl focus:border-[#C5AA53]"
                  disabled={isLoading}
                />
                <Button
                  type="submit"
                  disabled={!token.trim() || isLoading}
                  className="w-full h-12 bg-[#C5AA53] hover:bg-[#C5AA53]/90 text-[#0F0F0F] font-semibold rounded-xl"
                >
                  {isLoading ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : (
                    <>
                      Openen
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-[#B9B3A7]/60">
            Voor groepen vanaf 7 personen
          </p>
        </motion.div>
      </div>

      {/* Footer */}
      <motion.footer
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.8 }}
        className="relative text-center py-6 border-t border-[#C5AA53]/10"
      >
        <p className="text-xs text-[#B9B3A7]/50">
          © {new Date().getFullYear()} El Gaucho • group.elgaucho.nl
        </p>
      </motion.footer>
    </div>
  );
}