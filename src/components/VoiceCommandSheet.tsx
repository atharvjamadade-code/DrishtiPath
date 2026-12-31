import { FormEvent, useState } from 'react';
import { Mic, Send, X } from 'lucide-react';
import { QUICK_VOICE_COMMANDS } from '../data/drishtiData';

interface VoiceCommandSheetProps {
  isOpen: boolean;
  isListening: boolean;
  voiceError: string | null;
  lastTranscript: string;
  lastReply: string;
  onClose: () => void;
  onStartListening: () => void;
  onSubmitCommand: (command: string) => void;
}

export function VoiceCommandSheet({
  isOpen,
  isListening,
  voiceError,
  lastTranscript,
  lastReply,
  onClose,
  onStartListening,
  onSubmitCommand,
}: VoiceCommandSheetProps) {
  const [textInput, setTextInput] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = textInput.trim();
    if (!trimmed) return;
    onSubmitCommand(trimmed);
    setTextInput('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 flex items-end sm:items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="voice-sheet-title"
    >
      <div className="w-full max-w-lg bg-surface-container border-4 border-primary rounded-md p-4 sm:p-5 flex flex-col gap-4 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-2 border-b-2 border-outline-variant pb-3">
          <h2 id="voice-sheet-title" className="font-headline text-[22px] font-extrabold text-primary uppercase">
            Voice Command
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close voice command panel"
            className="w-11 h-11 rounded-sm border-2 border-outline text-on-surface flex items-center justify-center hover:border-primary"
          >
            <X className="w-6 h-6" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={onStartListening}
          className={`w-full min-h-[76px] rounded-md border-4 flex items-center justify-center gap-3 font-label text-[16px] font-extrabold uppercase transition-colors ${
            isListening
              ? 'bg-on-surface text-surface border-primary'
              : 'bg-primary text-on-primary border-primary'
          }`}
        >
          <Mic className="w-8 h-8 shrink-0" strokeWidth={2.5} aria-hidden="true" />
          <span>{isListening ? 'LISTENING... SPEAK NOW' : 'START MICROPHONE'}</span>
        </button>

        {voiceError && (
          <p className="font-body text-[14px] font-semibold text-primary bg-surface border-2 border-primary rounded-sm px-3 py-2">
            {voiceError}
          </p>
        )}

        {(lastTranscript || lastReply) && (
          <div className="bg-surface border-2 border-outline-variant rounded-sm p-3 flex flex-col gap-1">
            {lastTranscript && (
              <p className="font-body text-[14px] font-semibold text-primary">
                Heard: “{lastTranscript}”
              </p>
            )}
            <p className="font-body text-[15px] font-semibold text-on-surface">{lastReply}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex items-stretch gap-2">
          <input
            type="text"
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
            placeholder="Type e.g. Washroom layout or Madurai..."
            aria-label="Type a voice command"
            className="flex-1 min-h-[52px] bg-surface text-on-surface border-2 border-outline rounded-sm px-3 font-body text-[16px] font-semibold placeholder:text-on-surface-variant/70"
          />
          <button
            type="submit"
            aria-label="Run typed command"
            className="min-h-[52px] min-w-[52px] bg-primary text-on-primary rounded-sm border-2 border-primary flex items-center justify-center"
          >
            <Send className="w-6 h-6" aria-hidden="true" />
          </button>
        </form>

        <div className="flex flex-col gap-2">
          <span className="font-label text-[13px] font-bold uppercase text-on-surface-variant">
            Tap a Command
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {QUICK_VOICE_COMMANDS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => {
                  onSubmitCommand(cmd);
                  onClose();
                }}
                className="min-h-[46px] bg-surface text-on-surface border-2 border-outline-variant rounded-sm px-3 py-2 text-left font-body text-[14px] font-semibold hover:border-primary hover:text-primary transition-colors"
              >
                {cmd}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
