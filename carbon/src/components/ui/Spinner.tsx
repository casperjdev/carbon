import React, { useId } from 'react';

type SpinnerProps = Omit<React.SVGProps<SVGSVGElement>, 'color'> & {
	size?: number | string;
	highlightColor?: string;
	highlightOpacity?: number;
	duration?: number;
	segmentLength?: number;
};

const LOGO_PATH =
	'M1130 4403 c-272 -19 -510 -125 -707 -316 -223 -216 -327 -483 -310 -792 8 -140 36 -255 91 -370 59 -125 103 -192 184 -277 l70 -73 -35 -40 c-143 -163 -234 -385 -253 -615 -5 -63 -10 -359 -10 -657 l0 -543 22 -5 c13 -3 160 -4 328 -3 l305 3 5 600 c6 672 4 648 81 764 70 105 167 175 284 206 44 11 113 15 267 15 l208 0 1 -612 c1 -337 4 -694 8 -793 l6 -180 320 0 320 0 3 783 2 782 280 0 280 0 0 -780 0 -780 25 -6 c13 -3 271 -4 572 -1 506 4 555 6 638 25 780 177 1143 1047 709 1699 -31 47 -104 133 -163 193 -95 97 -116 113 -201 154 -106 51 -271 97 -430 121 -91 14 -443 37 -474 32 -8 -1 -12 219 -14 736 l-2 737 -323 -2 -322 -3 -6 -610 c-3 -335 -7 -667 -8 -737 l-1 -128 -278 0 -279 0 -7 732 c-4 402 -9 735 -12 740 -5 7 -1067 9 -1174 1z m530 -1049 l0 -415 -287 3 -288 3 -68 32 c-128 61 -222 178 -248 312 -30 156 54 329 202 418 93 55 135 62 427 62 l262 1 0 -416z m2329 -1069 c87 -21 153 -59 224 -128 243 -240 151 -640 -178 -767 -55 -22 -79 -24 -277 -28 l-218 -4 0 471 0 471 193 0 c136 0 211 -5 256 -15z';
const PATH_1 =
	'M321 440 L321 250 L120 250 C70 250 46 215 46 180 C46 135 75 103 120 103 L198 103 L198 440';
const PATH_2 =
	'M46 440 L46 180 C46 135 75 103 120 103 L198 103 L198 250 L400 250 C440 250 467 290 467 330 C467 380 435 408 400 408 L321 408 L321 71';

export const Spinner = ({
	size = 64,
	highlightColor = '#e5e5e5',
	highlightOpacity = 0.5,
	duration = 0.75,
	segmentLength = 32,
	...props
}: SpinnerProps) => {
	const uid = useId().replace(/:/g, '');
	const clipId = `logo-clip-${uid}`;
	const keyframes = `sweep-${uid}`;
	const cls = `seg-${uid}`;

	return (
		<svg
			{...props}
			version='1.0'
			xmlns='http://www.w3.org/2000/svg'
			width={size}
			height={size}
			viewBox='0 0 512 512'
			preserveAspectRatio='xMidYMid meet'
			role='img'
			aria-label='Loading'>
			<style>{`
        @keyframes ${keyframes} {
          from { stroke-dashoffset: ${segmentLength}; }
          to   { stroke-dashoffset: -100; }
        }
        .${cls} {
          fill: none;
          stroke: ${highlightColor};
          stroke-opacity: ${highlightOpacity};
          stroke-width: 84;
          stroke-linejoin: miter;
          stroke-dasharray: ${segmentLength} 300;
          animation: ${keyframes} ${duration}s ease-in-out infinite alternate;
        }
        .${cls}.b { animation-direction: alternate-reverse; }
        @media (prefers-reduced-motion: reduce) {
          .${cls} { animation-duration: ${duration * 3}s; }
        }
      `}</style>

			<defs>
				<clipPath id={clipId}>
					<path transform='translate(0,512) scale(0.1,-0.1)' d={LOGO_PATH} />
				</clipPath>
			</defs>

			<g transform='translate(0,512) scale(0.1,-0.1)' fill='currentColor' stroke='none'>
				<path d={LOGO_PATH} />
			</g>

			<g clipPath={`url(#${clipId})`}>
				<path className={cls} d={PATH_1} pathLength={100} />
				<path className={`${cls} b`} d={PATH_2} pathLength={100} />
			</g>
		</svg>
	);
};
