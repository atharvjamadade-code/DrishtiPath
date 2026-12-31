import { useEffect, useRef, useState } from 'react';
import { speakText, triggerHaptic } from '../utils/speechAndHaptics';

export interface DictationState {
  label: string;
  isInteractive: boolean;
  timestamp: number;
}

const INTERACTIVE_SELECTOR = 'button, a, [role="button"], input, textarea, select, summary';
const READABLE_SELECTOR = 'h1, h2, h3, h4, p, li, img, [role="alert"], [role="status"], label, span';
const DOUBLE_CLICK_WINDOW_MS = 750;
const ACRONYMS = new Set(['AI', 'CMRL', 'CMBT', 'TNSTC', 'SMS', 'FPS', 'RAM', 'ID', 'DP', 'GPS', 'AC']);

function toNaturalSpeechCase(text: string): string {
  return text
    .split(/\s+/)
    .map((word) => {
      const stripped = word.replace(/[^A-Za-z]/g, '');
      if (stripped.length <= 1 || ACRONYMS.has(stripped.toUpperCase())) {
        return word;
      }
      if (word === word.toUpperCase() && /[A-Z]{2,}/.test(word)) {
        return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
      }
      return word;
    })
    .join(' ');
}

function getElementDictationLabel(el: Element): string {
  const explicit = el.getAttribute('data-dictate') || el.getAttribute('aria-label');
  if (explicit && explicit.trim()) {
    return explicit.trim();
  }

  if (el instanceof HTMLImageElement) {
    return el.alt?.trim() || 'Image';
  }

  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
    const label = el.placeholder || el.value || 'Text input';
    return label.trim();
  }

  // Prefer structured child headings/paragraphs for rich cards so dictation pauses naturally
  const heading = el.querySelector('h1, h2, h3');
  if (heading && el.matches(INTERACTIVE_SELECTOR)) {
    const title = (heading.textContent || '').replace(/\s+/g, ' ').trim();
    const descEl = el.querySelector('p');
    const desc = descEl ? (descEl.textContent || '').replace(/\s+/g, ' ').trim() : '';
    const combined = desc ? `${title}. ${desc}` : title;
    return toNaturalSpeechCase(combined.replace(/[•·]/g, ', ').replace(/\s+/g, ' ').trim());
  }

  const rawText = (el.textContent || '')
    .replace(/[•·]/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!rawText) {
    return 'Button';
  }

  const normalized = toNaturalSpeechCase(rawText);
  return normalized.length > 140 ? `${normalized.slice(0, 140).trim()}...` : normalized;
}

export function useClickToDictate() {
  const [dictation, setDictation] = useState<DictationState | null>(null);
  const lastClickRef = useRef<{ el: Element; time: number } | null>(null);
  const activeElRef = useRef<Element | null>(null);
  const clearTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearHighlight = () => {
      if (activeElRef.current) {
        activeElRef.current.removeAttribute('data-dictate-active');
        activeElRef.current = null;
      }
    };

    const setHighlight = (el: Element) => {
      if (activeElRef.current && activeElRef.current !== el) {
        activeElRef.current.removeAttribute('data-dictate-active');
      }
      el.setAttribute('data-dictate-active', 'true');
      activeElRef.current = el;
    };

    const scheduleBannerClear = () => {
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
      clearTimerRef.current = window.setTimeout(() => {
        setDictation(null);
      }, 3200);
    };

    const handleCaptureClick = (event: MouseEvent) => {
      // Allow keyboard activation (Enter/Space) and programmatic clicks to run normally
      if (event.detail === 0) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const interactiveEl = target.closest(INTERACTIVE_SELECTOR);
      const now = Date.now();

      if (interactiveEl) {
        const last = lastClickRef.current;
        const isSecondClick =
          last !== null &&
          last.el === interactiveEl &&
          now - last.time <= DOUBLE_CLICK_WINDOW_MS;

        if (isSecondClick) {
          // Activate on double-click: reset tracking so a triple-click won't double-fire
          lastClickRef.current = null;
          clearHighlight();
          triggerHaptic([60, 40, 60]);
          if (interactiveEl instanceof HTMLInputElement || interactiveEl instanceof HTMLTextAreaElement) {
            interactiveEl.focus();
          }
          setDictation(null);
          return;
        }

        // First click: block action, highlight element, and dictate label
        event.preventDefault();
        event.stopPropagation();

        lastClickRef.current = { el: interactiveEl, time: now };
        setHighlight(interactiveEl);

        const label = getElementDictationLabel(interactiveEl);
        setDictation({ label, isInteractive: true, timestamp: now });
        scheduleBannerClear();
        triggerHaptic([35]);
        speakText(label);
        return;
      }

      // Clicking any non-interactive content dictates its text/description
      const readableEl = target.closest(READABLE_SELECTOR);
      if (readableEl) {
        const label = getElementDictationLabel(readableEl);
        if (label) {
          lastClickRef.current = null;
          setHighlight(readableEl);
          setDictation({ label, isInteractive: false, timestamp: now });
          scheduleBannerClear();
          triggerHaptic([25]);
          speakText(label);
        }
      }
    };

    // Also block native mouse-down focus on inputs during the first click so typing waits for double-click
    const handleCaptureMouseDown = (event: MouseEvent) => {
      if (event.detail === 0) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement) {
        const last = lastClickRef.current;
        const isAlreadySelected = last !== null && last.el === target && Date.now() - last.time <= DOUBLE_CLICK_WINDOW_MS;
        if (!isAlreadySelected) {
          event.preventDefault();
        }
      }
    };

    document.addEventListener('click', handleCaptureClick, true);
    document.addEventListener('mousedown', handleCaptureMouseDown, true);

    return () => {
      document.removeEventListener('click', handleCaptureClick, true);
      document.removeEventListener('mousedown', handleCaptureMouseDown, true);
      clearHighlight();
      if (clearTimerRef.current !== null) {
        window.clearTimeout(clearTimerRef.current);
      }
    };
  }, []);

  return dictation;
}
