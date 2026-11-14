'use client';

import { useState, useEffect, useCallback } from 'react';
import dynamic from 'next/dynamic';

const Confetti = dynamic(() => import('react-confetti'), { ssr: false });

const CONFETTI_DURATION_MS = 5000;
const CONFETTI_PIECE_COUNT = 220;
const CONFETTI_GRAVITY = 0.15;
const INITIAL_VIEWPORT_SIZE = { width: 0, height: 0 };

/**
 * Componente cliente para disparar animação de confetes ao carregar a página.
 *
 * Responsabilidade: Monitorar dimensões da janela com baixo impacto, respeitar preferência de movimento reduzido
 * e desmontar o canvas ao término da animação.
 * Parâmetros: Nenhum.
 * Retorno: Elemento Confetti ajustado à tela do usuário ou nulo antes da medição, após término ou com redução de movimento ativa.
 * Efeitos colaterais: Registra listener passivo de resize com throttling via requestAnimationFrame e temporizador de ciclo.
 * Regras de negócio: Respeita 'prefers-reduced-motion: reduce' evitando carregar o chunk dinâmico quando ativo; encerra geração após 5 segundos e desmonta o canvas após conclusão.
 */
export default function ConfettiEffect() {
  const [viewportSize, setViewportSize] = useState(INITIAL_VIEWPORT_SIZE);
  const [isRecycling, setIsRecycling] = useState(true);
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    if (prefersReducedMotion) {
      return;
    }

    let animationFrameId = null;

    const updateViewportSize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;

      setViewportSize((previousSize) => {
        if (
          previousSize.width === nextWidth &&
          previousSize.height === nextHeight
        ) {
          return previousSize;
        }
        return { width: nextWidth, height: nextHeight };
      });
    };

    const handleResize = () => {
      if (animationFrameId !== null) {
        return;
      }

      animationFrameId = window.requestAnimationFrame(() => {
        animationFrameId = null;
        updateViewportSize();
      });
    };

    updateViewportSize();
    window.addEventListener('resize', handleResize, { passive: true });

    const recycleTimer = window.setTimeout(() => {
      setIsRecycling(false);
    }, CONFETTI_DURATION_MS);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.clearTimeout(recycleTimer);
      if (animationFrameId !== null) {
        window.cancelAnimationFrame(animationFrameId);
      }
    };
  }, []);

  const handleConfettiComplete = useCallback(() => {
    setIsCompleted(true);
  }, []);

  if (
    isCompleted ||
    viewportSize.width === 0 ||
    viewportSize.height === 0
  ) {
    return null;
  }

  return (
    <Confetti
      width={viewportSize.width}
      height={viewportSize.height}
      recycle={isRecycling}
      numberOfPieces={CONFETTI_PIECE_COUNT}
      gravity={CONFETTI_GRAVITY}
      onConfettiComplete={handleConfettiComplete}
    />
  );
}
