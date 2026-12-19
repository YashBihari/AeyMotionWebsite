import { useEffect, useId } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from 'motion/react';

export interface ServiceRadarConfig {
  id: string;
  title: string;
  awareness: number;
  nurturing: number;
  converting: number;
}

interface ServiceRadarChartProps {
  config: ServiceRadarConfig;
}

const CENTER_X = 210;
const CENTER_Y = 194;
const OUTER_RADIUS = 144;
const MAX_LEVEL = 5;
const LEVELS = [1, 2, 3, 4, 5] as const;

// Equilateral triangle vertex angles in degrees: top, bottom-left, bottom-right
const ANGLES = {
  awareness: (-90 * Math.PI) / 180,
  nurturing: (150 * Math.PI) / 180,
  converting: (30 * Math.PI) / 180,
} as const;

function getVertex(angle: number, level: number) {
  const r = (OUTER_RADIUS * level) / MAX_LEVEL;
  return {
    x: CENTER_X + r * Math.cos(angle),
    y: CENTER_Y + r * Math.sin(angle),
  };
}

function getTrianglePoints(a: number, n: number, c: number) {
  const pA = getVertex(ANGLES.awareness, a);
  const pN = getVertex(ANGLES.nurturing, n);
  const pC = getVertex(ANGLES.converting, c);
  return `${pA.x.toFixed(2)},${pA.y.toFixed(2)} ${pN.x.toFixed(2)},${pN.y.toFixed(2)} ${pC.x.toFixed(2)},${pC.y.toFixed(2)}`;
}

const ARROW_LEVEL = MAX_LEVEL + 0.72;
const ARROW_A = getVertex(ANGLES.awareness, ARROW_LEVEL);
const ARROW_N = getVertex(ANGLES.nurturing, ARROW_LEVEL);
const ARROW_C = getVertex(ANGLES.converting, ARROW_LEVEL);

export default function ServiceRadarChart({ config }: ServiceRadarChartProps) {
  const reduceMotion = useReducedMotion();
  const filterId = useId().replace(/:/g, '');
  const arrowMarkerId = `radar-arrow-${filterId}`;
  const strokeGradId = `radar-stroke-${filterId}`;
  const fillGradId = `radar-fill-${filterId}`;

  const mvA = useMotionValue(config.awareness);
  const mvN = useMotionValue(config.nurturing);
  const mvC = useMotionValue(config.converting);

  useEffect(() => {
    if (reduceMotion) {
      mvA.set(config.awareness);
      mvN.set(config.nurturing);
      mvC.set(config.converting);
      return;
    }

    const transition = {
      type: 'spring' as const,
      stiffness: 115,
      damping: 19,
      mass: 0.9,
    };

    const controls = [
      animate(mvA, config.awareness, transition),
      animate(mvN, config.nurturing, transition),
      animate(mvC, config.converting, transition),
    ];

    return () => {
      controls.forEach(c => c.stop());
    };
  }, [config.awareness, config.nurturing, config.converting, mvA, mvN, mvC, reduceMotion]);

  const polygonPoints = useTransform([mvA, mvN, mvC], ([a, n, c]) =>
    getTrianglePoints(a as number, n as number, c as number)
  );

  const ax = useTransform(mvA, v => getVertex(ANGLES.awareness, v).x);
  const ay = useTransform(mvA, v => getVertex(ANGLES.awareness, v).y);
  const nx = useTransform(mvN, v => getVertex(ANGLES.nurturing, v).x);
  const ny = useTransform(mvN, v => getVertex(ANGLES.nurturing, v).y);
  const cx = useTransform(mvC, v => getVertex(ANGLES.converting, v).x);
  const cy = useTransform(mvC, v => getVertex(ANGLES.converting, v).y);

  const ariaSummary = `${config.title} impact chart: Awareness ${config.awareness} of 5, Nurturing ${config.nurturing} of 5, Converting ${config.converting} of 5.`;

  return (
    <div
      role="img"
      aria-label={ariaSummary}
      className="relative flex w-full items-center justify-center bg-transparent py-2 sm:p-4"
    >
      <svg
        viewBox="0 -3 420 312"
        className="h-auto w-full max-w-[420px] overflow-visible select-none"
        aria-hidden="true"
      >
        <defs>
          {/* Website brand gradient matching Hero & CSS palette: cream-peach → blush → violet → purple */}
          <linearGradient
            id={strokeGradId}
            gradientUnits="userSpaceOnUse"
            x1="82"
            y1="50"
            x2="338"
            y2="270"
          >
            <stop offset="0%" stopColor="#F5A459" />
            <stop offset="32%" stopColor="#D68A98" />
            <stop offset="66%" stopColor="#A35DCD" />
            <stop offset="100%" stopColor="#7027F1" />
          </linearGradient>

          <linearGradient
            id={fillGradId}
            gradientUnits="userSpaceOnUse"
            x1="82"
            y1="50"
            x2="338"
            y2="270"
          >
            <stop offset="0%" stopColor="#FFD5A0" stopOpacity="0.34" />
            <stop offset="25%" stopColor="#F5A459" stopOpacity="0.28" />
            <stop offset="50%" stopColor="#D68A98" stopOpacity="0.26" />
            <stop offset="76%" stopColor="#A35DCD" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#7027F1" stopOpacity="0.26" />
          </linearGradient>

          <marker
            id={arrowMarkerId}
            viewBox="0 0 10 10"
            refX="6.5"
            refY="5"
            markerWidth="6.5"
            markerHeight="6.5"
            orient="auto"
          >
            <path d="M 0 1.5 L 9 5 L 0 8.5 L 2.2 5 Z" fill="rgba(23, 23, 23, 0.55)" />
          </marker>
        </defs>

        {/* 5 concentric equilateral triangle rings */}
        <g fill="none">
          {LEVELS.map(level => (
            <polygon
              key={level}
              points={getTrianglePoints(level, level, level)}
              stroke={level === MAX_LEVEL ? 'rgba(23, 23, 23, 0.28)' : 'rgba(23, 23, 23, 0.14)'}
              strokeWidth={level === MAX_LEVEL ? 1.15 : 0.9}
            />
          ))}
        </g>

        {/* 3 extended radial axis lines with arrowheads */}
        <g
          stroke="rgba(23, 23, 23, 0.5)"
          strokeWidth={1.6}
          strokeLinecap="round"
        >
          <line
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={ARROW_A.x}
            y2={ARROW_A.y}
            markerEnd={`url(#${arrowMarkerId})`}
          />
          <line
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={ARROW_N.x}
            y2={ARROW_N.y}
            markerEnd={`url(#${arrowMarkerId})`}
          />
          <line
            x1={CENTER_X}
            y1={CENTER_Y}
            x2={ARROW_C.x}
            y2={ARROW_C.y}
            markerEnd={`url(#${arrowMarkerId})`}
          />
        </g>

        {/* Axis vertex labels */}
        <g
          fill="rgba(23, 23, 23, 0.85)"
          fontSize="12.5"
          fontWeight="500"
          letterSpacing="0.01em"
          className="font-sans"
        >
          <text x={ARROW_A.x} y={ARROW_A.y - 14} textAnchor="middle">
            Awareness
          </text>
          <text x={ARROW_N.x - 4} y={ARROW_N.y + 22} textAnchor="middle">
            Nurturing
          </text>
          <text x={ARROW_C.x + 4} y={ARROW_C.y + 22} textAnchor="middle">
            Converting
          </text>
        </g>

        {/* Main filled & stroked morphing triangle with normal line weight */}
        <motion.polygon
          points={polygonPoints}
          fill={`url(#${fillGradId})`}
          stroke={`url(#${strokeGradId})`}
          strokeWidth={1.25}
          strokeLinejoin="round"
        />

        {/* Vertex dots tinted with the matching gradient stops */}
        <motion.circle cx={ax} cy={ay} r={4.2} fill="#F5A459" />
        <motion.circle cx={nx} cy={ny} r={4.2} fill="#A35DCD" />
        <motion.circle cx={cx} cy={cy} r={4.2} fill="#7027F1" />

        {/* Bright inner cores on each vertex dot */}
        <motion.circle cx={ax} cy={ay} r={1.6} fill="#FFFFFF" />
        <motion.circle cx={nx} cy={ny} r={1.6} fill="#FFFFFF" />
        <motion.circle cx={cx} cy={cy} r={1.6} fill="#FFFFFF" />
      </svg>
    </div>
  );
}
