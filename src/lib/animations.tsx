/**
 * Utilitaires et composants pour les animations Framer Motion
 */

import { motion } from "framer-motion";
import { ReactNode, useEffect, useState } from "react";

/**
 * Variantes d'animation pour un conteneur staggered
 * Les enfants apparaissent les uns après les autres
 */
export const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2,
    },
  },
};

/**
 * Variantes d'animation pour les cartes de stats
 * Apparition du bas vers le haut avec un rebond (spring)
 */
export const statCardVariants = {
  hidden: {
    opacity: 0,
    y: 20,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 12,
      duration: 0.5,
    },
  },
};

/**
 * Variantes d'animation pour les éléments du tableau
 * Fondu progressif avec un léger décalage
 */
export const tableRowVariants = {
  hidden: {
    opacity: 0,
    x: -10,
  },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

/**
 * Variantes d'animation pour les sections (tableaux, etc)
 * Fondu progressif simple
 */
export const sectionFadeVariants = {
  hidden: {
    opacity: 0,
  },
  visible: {
    opacity: 1,
    transition: {
      duration: 0.5,
      ease: "easeOut",
    },
  },
};

/**
 * Composant de compteur animé
 * Affiche un nombre qui défile de 0 jusqu'à la valeur réelle
 */
interface CountUpNumberProps {
  value: number;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
}

export const CountUpNumber: React.FC<CountUpNumberProps> = ({
  value,
  duration = 0.5,
  decimals = 0,
  prefix = "",
  suffix = "",
}) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let animationFrameId: number;
    let startValue = 0;
    const startTime = performance.now();

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / (duration * 1000), 1);

      const newValue = startValue + (value - startValue) * progress;
      setDisplayValue(newValue);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [value, duration]);

  const formattedValue = displayValue.toFixed(decimals);

  return (
    <span>
      {prefix}
      {formattedValue}
      {suffix}
    </span>
  );
};

/**
 * Composant conteneur staggered pour les animations
 * Enveloppe les enfants et les fait apparaître progressivement
 */
interface StaggerContainerProps {
  children: ReactNode;
  className?: string;
}

export const StaggerContainer: React.FC<StaggerContainerProps> = ({
  children,
  className = "",
}) => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Composant d'animation simple (fade-in)
 */
interface AnimatedDivProps {
  children: ReactNode;
  className?: string;
  variants?: typeof sectionFadeVariants;
}

export const AnimatedDiv: React.FC<AnimatedDivProps> = ({
  children,
  className = "",
  variants = sectionFadeVariants,
}) => {
  return (
    <motion.div
      variants={variants as any}
      initial="hidden"
      animate="visible"
      className={className}
    >
      {children}
    </motion.div>
  );
};

/**
 * Composant pour animer les éléments du tableau
 */
interface AnimatedTableRowProps {
  children: ReactNode;
  id?: string;
  className?: string;
  index?: number;
}

export const AnimatedTableRow: React.FC<AnimatedTableRowProps> = ({
  children,
  id,
  className = "",
  index = 0,
}) => {
  return (
    <motion.tr
      id={id}
      className={className}
      variants={tableRowVariants as any}
      initial="hidden"
      animate="visible"
      transition={{
        delay: index * 0.05,
      }}
    >
      {children}
    </motion.tr>
  );
};
