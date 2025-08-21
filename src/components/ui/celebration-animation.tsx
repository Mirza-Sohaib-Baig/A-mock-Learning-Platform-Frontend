"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle, PartyPopper, Sparkles, Star, Trophy, X } from "lucide-react";
import { useEffect, useState } from "react";

interface CelebrationAnimationProps {
  isVisible: boolean;
  onComplete?: () => void;
  type?: "success" | "pass" | "excellent";
}

export function CelebrationAnimation({ 
  isVisible, 
  onComplete, 
  type = "pass" 
}: CelebrationAnimationProps) {
  const [showConfetti, setShowConfetti] = useState(false);
  const [showFireworks, setShowFireworks] = useState(false);

  useEffect(() => {
    if (isVisible) {
      // Start confetti after a short delay
      const confettiTimer = setTimeout(() => setShowConfetti(true), 200);
      // Start fireworks after confetti
      const fireworksTimer = setTimeout(() => setShowFireworks(true), 800);
      
      // Complete animation after 5 seconds (increased from 3)
      const completeTimer = setTimeout(() => {
        onComplete?.();
      }, 5000);

      return () => {
        clearTimeout(confettiTimer);
        clearTimeout(fireworksTimer);
        clearTimeout(completeTimer);
      };
    }
  }, [isVisible, onComplete]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {/* Close button */}
      <motion.button
        initial={{ opacity: 0, scale: 0 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 2, duration: 0.5 }}
        onClick={() => onComplete?.()}
        className="absolute top-6 right-6 z-10 pointer-events-auto bg-white/90 hover:bg-white rounded-full p-2 shadow-lg border border-gray-200 transition-colors"
      >
        <X className="w-5 h-5 text-gray-600" />
      </motion.button>

      {/* Background overlay with gradient */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-gradient-to-br from-green-400/20 via-blue-400/20 to-purple-400/20"
      />

      {/* Success Icon Animation */}
      <motion.div
        initial={{ scale: 0, rotate: -180 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 200, 
          damping: 25,
          delay: 0.2,
          duration: 1.5
        }}
        className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
      >
        <div className="relative">
          {/* Main success icon */}
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 3, -3, 0]
            }}
            transition={{ 
              duration: 3,
              ease: "easeInOut"
            }}
            className="text-8xl text-green-500 drop-shadow-2xl"
          >
            {type === "excellent" ? <Trophy /> : <CheckCircle />}
          </motion.div>

          {/* Orbiting stars */}
          {[0, 1, 2, 3].map((i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + i * 0.2, duration: 1.5 }}
              className="absolute"
              style={{
                top: `${50 + 40 * Math.cos((i * 90) * Math.PI / 180)}%`,
                left: `${50 + 40 * Math.sin((i * 90) * Math.PI / 180)}%`,
              }}
            >
              <motion.div
                animate={{ 
                  rotate: 360,
                  scale: [1, 1.3, 1]
                }}
                transition={{ 
                  duration: 4,
                  ease: "easeInOut"
                }}
                className="text-2xl text-yellow-400"
              >
                <Star />
              </motion.div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Confetti Animation */}
      <AnimatePresence>
        {showConfetti && (
          <div className="absolute inset-0">
            {Array.from({ length: 50 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  opacity: 0,
                  y: -100,
                  x: Math.random() * window.innerWidth,
                  rotate: 0
                }}
                animate={{ 
                  opacity: [0, 1, 0],
                  y: window.innerHeight + 100,
                  x: Math.random() * window.innerWidth,
                  rotate: 360
                }}
                transition={{ 
                  duration: 4 + Math.random() * 2,
                  delay: Math.random() * 1,
                  ease: "easeOut"
                }}
                className="absolute w-2 h-2"
                style={{
                  backgroundColor: [
                    '#FF6B6B', '#4ECDC4', '#45B7D1', 
                    '#96CEB4', '#FFEAA7', '#DDA0DD',
                    '#98D8C8', '#F7DC6F', '#BB8FCE'
                  ][Math.floor(Math.random() * 9)]
                }}
              />
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Fireworks Animation */}
      <AnimatePresence>
        {showFireworks && (
          <div className="absolute inset-0">
            {Array.from({ length: 8 }).map((_, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute"
                style={{
                  top: `${20 + (i * 10)}%`,
                  left: `${20 + (i * 15)}%`,
                }}
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: [0, 1.2, 0] }}
                  transition={{ 
                    duration: 2.5,
                    delay: i * 0.3,
                    ease: "easeOut"
                  }}
                  className="w-4 h-4 rounded-full"
                  style={{
                    backgroundColor: [
                      '#FF6B6B', '#4ECDC4', '#45B7D1', 
                      '#96CEB4', '#FFEAA7', '#DDA0DD'
                    ][i % 6]
                  }}
                />
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {/* Floating celebration text */}
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.5, duration: 1.2 }}
        className="absolute bottom-20 left-1/2 transform -translate-x-1/2 text-center"
      >
        <motion.div
          animate={{ 
            scale: [1, 1.1, 1],
            rotate: [0, 2, -2, 0]
          }}
          transition={{ 
            duration: 3,
            ease: "easeInOut"
          }}
          className="text-4xl font-bold text-green-600 mb-2"
        >
          {type === "excellent" ? "EXCELLENT!" : 
           type === "pass" ? "PASSED!" : "SUCCESS!"}
        </motion.div>
        <motion.div
          animate={{ opacity: [0.8, 1, 0.8] }}
          transition={{ duration: 2.5, ease: "easeInOut" }}
          className="text-lg text-green-500 flex items-center justify-center gap-2"
        >
          <PartyPopper className="w-5 h-5" />
          Congratulations!
          <Sparkles className="w-5 h-5" />
        </motion.div>
      </motion.div>
    </div>
  );
}

// Simple confetti component for smaller celebrations
export function SimpleConfetti({ isVisible }: { isVisible: boolean }) {
  if (!isVisible) return null;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden">
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          initial={{ 
            opacity: 0,
            y: -50,
            x: Math.random() * 100 - 50
          }}
          animate={{ 
            opacity: [0, 1, 0],
            y: 100,
            x: Math.random() * 100 - 50
          }}
          transition={{ 
            duration: 2 + Math.random() * 1,
            delay: Math.random() * 0.5,
            ease: "easeOut"
          }}
          className="absolute w-1 h-1 rounded-full"
          style={{
            left: `${Math.random() * 100}%`,
            backgroundColor: [
              '#FF6B6B', '#4ECDC4', '#45B7D1', 
              '#96CEB4', '#FFEAA7', '#DDA0DD'
            ][Math.floor(Math.random() * 6)]
          }}
        />
      ))}
    </div>
  );
}
