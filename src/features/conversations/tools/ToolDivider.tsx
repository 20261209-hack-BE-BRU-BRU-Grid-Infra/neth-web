import { useRef } from "react";
import s from "./Tools.module.css";

const minWidth = 30;
const maxWidth = 70;
const keyStep = 5;

type Props = {
  panelId: string;
  width: number;
  onResize: (percent: number) => void;
  label: string;
  hint: string;
};

export function ToolDivider({ panelId, width, onResize, label, hint }: Props) {
  const grabOffset = useRef(0);
  function resize(percent: number) {
    onResize(Math.max(minWidth, Math.min(maxWidth, Math.round(percent))));
  }

  return <div role="separator" aria-orientation="vertical" aria-controls={panelId} aria-label={label}
    aria-valuemin={minWidth} aria-valuemax={maxWidth} aria-valuenow={width} aria-valuetext={width + "%"}
    tabIndex={0} title={hint} className={s.divider} data-tools-resize=""
    onPointerDown={event => {
      const divider = event.currentTarget;
      if (!event.isPrimary || event.button !== 0) return;
      const rect = divider.getBoundingClientRect();
      grabOffset.current = event.clientX - (rect.left + rect.width / 2);
      divider.setPointerCapture(event.pointerId);
      divider.focus({ preventScroll: true });
      event.preventDefault();
    }}
    onPointerMove={event => {
      const divider = event.currentTarget;
      if (!event.isPrimary || !divider.hasPointerCapture(event.pointerId)) return;
      const bounds = divider.parentElement?.getBoundingClientRect();
      if (bounds?.width) resize(100 * (bounds.right - event.clientX + grabOffset.current) / bounds.width);
    }}
    onKeyDown={event => {
      switch (event.key) {
        case "ArrowLeft": resize(width + keyStep); break;
        case "ArrowRight": resize(width - keyStep); break;
        case "Home": resize(minWidth); break;
        case "End": resize(maxWidth); break;
        default: return;
      }
      event.preventDefault();
    }}/>;
}
