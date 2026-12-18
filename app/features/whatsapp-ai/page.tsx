"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";

export default function MarketingAIPageRedirect() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/features/marketing-agent");
  }, [router]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="flex items-center justify-center min-h-[60vh] text-text-muted"
    >
      <p>Redirecting to Marketing AI Agent...</p>
    </motion.div>
  );
}
