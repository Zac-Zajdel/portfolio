import { useState } from 'react';
import { Hotspot, Stage } from '@/components/hunt/stage';
// Not lazy: iPhones only open the keyboard if the terminal is ready by the tap.
import Terminal from '@/components/hunt/terminal';

/** The old green screen. Clicking it opens a terminal that works. */
export default function Phosphor() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Stage
        art={
          <g className="stroke-none">
            <text
              x="700"
              y="238"
              className="fill-accent text-[34px]"
              style={{ fontFamily: 'var(--display)' }}
            >
              visitor:~$
            </text>
            <rect
              x="846"
              y="214"
              width="15"
              height="26"
              className="animate-blink fill-accent"
            />
          </g>
        }
      >
        <Hotspot
          label="Open the terminal"
          box={[0, 45, 1600, 375]}
          onClick={() => setIsOpen(true)}
        />
      </Stage>
      {isOpen && <Terminal onClose={() => setIsOpen(false)} />}
    </>
  );
}
