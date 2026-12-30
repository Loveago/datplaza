"use client";

import * as React from "react";
import { Smile, Paperclip, Send, X, Loader2 } from "lucide-react";
import { useToast } from "@/components/toast";

const EMOJI_GROUPS = [
  "😀", "😃", "😄", "😁", "😊", "😇", "😉", "😍", "😘", "😂",
  "🤣", "😅", "🤔", "😢", "😭", "😤", "🙏", "👍", "👎", "👏",
  "🙌", "👌", "🤝", "✌️", "💪", "❤️", "💚", "💙", "🔥", "✨",
  "🎉", "✅", "❌", "⚠️", "⏳", "📞", "💬", "💰", "📦", "🚀",
];

const IMG_TOKEN_REGEX = /^\[\[IMG:(\/api\/chat\/media\/[a-zA-Z0-9._-]+)\]\]\n?/;

/** Formats a chat message preview for conversation lists (hides raw image tokens). */
export function formatChatPreview(text: string | null | undefined): string {
  if (!text) return "";
  if (IMG_TOKEN_REGEX.test(text)) {
    const caption = text.replace(IMG_TOKEN_REGEX, "").trim();
    return caption ? `📷 ${caption}` : "📷 Photo";
  }
  return text;
}

/** Renders a chat message body with inline image preview & preserved line breaks. */
export function ChatMessageBody({ text }: { text: string }) {
  const match = text.match(IMG_TOKEN_REGEX);
  const imageUrl = match?.[1] ?? null;
  const caption = imageUrl ? text.replace(IMG_TOKEN_REGEX, "") : text;

  return (
    <div className="space-y-1.5">
      {imageUrl && (
        <a
          href={imageUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block overflow-hidden rounded-xl border border-[#D8DFEE] dark:border-[#242E47]"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt="Chat attachment"
            className="max-h-56 w-auto max-w-full rounded-xl object-cover hover:opacity-95 transition"
            loading="lazy"
          />
        </a>
      )}
      {caption && (
        <p className="whitespace-pre-wrap break-words">{caption}</p>
      )}
    </div>
  );
}

export interface ChatComposerProps {
  value: string;
  onChange: (next: string) => void;
  onSubmit: (payload: string) => Promise<void> | void;
  onBack?: () => void;
  disabled?: boolean;
  placeholder?: string;
  sendLabel?: string;
  compact?: boolean;
}

export function ChatComposer({
  value,
  onChange,
  onSubmit,
  onBack,
  disabled = false,
  placeholder = "Write a message…",
  sendLabel,
  compact = false,
}: ChatComposerProps) {
  const { toast } = useToast();
  const [emojiOpen, setEmojiOpen] = React.useState(false);
  const [uploading, setUploading] = React.useState(false);
  const [attachmentUrl, setAttachmentUrl] = React.useState<string | null>(null);
  const fileRef = React.useRef<HTMLInputElement | null>(null);
  const textareaRef = React.useRef<HTMLTextAreaElement | null>(null);
  const emojiContainerRef = React.useRef<HTMLDivElement | null>(null);

  // Close emoji picker on outside click
  React.useEffect(() => {
    if (!emojiOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        emojiContainerRef.current &&
        !emojiContainerRef.current.contains(e.target as Node)
      ) {
        setEmojiOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [emojiOpen]);

  const uploadImage = async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast("Only image files (JPG, PNG, WebP, GIF) are allowed.", "error");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast("Image must be 5 MB or smaller.", "error");
      return;
    }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/chat/upload", { method: "POST", body: fd });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.url) {
        toast(json.error || "Could not upload image", "error");
        return;
      }
      setAttachmentUrl(json.url);
    } catch {
      toast("Upload failed. Please try again.", "error");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const insertEmoji = (emoji: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChange(value + emoji);
      return;
    }
    const start = el.selectionStart ?? value.length;
    const end = el.selectionEnd ?? value.length;
    const next = value.slice(0, start) + emoji + value.slice(end);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + emoji.length, start + emoji.length);
    });
  };

  const doSend = async () => {
    if (disabled || uploading) return;
    const trimmed = value.trim();
    if (!trimmed && !attachmentUrl) return;
    const finalPayload = attachmentUrl
      ? `[[IMG:${attachmentUrl}]]${trimmed ? `\n${trimmed}` : ""}`
      : trimmed;
    setEmojiOpen(false);
    setAttachmentUrl(null);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
    await onSubmit(finalPayload);
  };

  const canSend = (value.trim().length > 0 || !!attachmentUrl) && !disabled && !uploading;

  return (
    <div className="relative shrink-0 border-t border-[#D8DFEE] bg-[#FFFFFF] dark:border-[#242E47] dark:bg-[#0E1320]">
      {/* Attachment Preview */}
      {attachmentUrl && (
        <div className="flex items-center gap-2.5 border-b border-[#D8DFEE] bg-[#F4F6FB] px-3 py-2 dark:border-[#242E47] dark:bg-[#161D31]">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={attachmentUrl}
              alt="Preview"
              className="h-14 w-14 rounded-xl border border-[#D8DFEE] object-cover dark:border-[#242E47]"
            />
            <button
              type="button"
              onClick={() => setAttachmentUrl(null)}
              className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow hover:bg-rose-700 cursor-pointer"
              aria-label="Remove photo"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
          <span className="text-xs text-[#4F5D78] dark:text-[#8F9EBC]">
            Photo ready to send
          </span>
        </div>
      )}

      {/* Textarea row */}
      <div className={compact ? "flex items-end gap-2 px-3 pt-2.5 pb-1" : "flex items-end gap-3 px-4 pt-3 pb-1"}>
        <textarea
          ref={textareaRef}
          rows={1}
          value={value}
          disabled={disabled}
          placeholder={placeholder}
          onChange={(e) => {
            onChange(e.target.value);
            e.target.style.height = "auto";
            e.target.style.height = `${Math.min(e.target.scrollHeight, 104)}px`;
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void doSend();
            }
          }}
          onPaste={(e) => {
            const items = e.clipboardData?.items;
            if (!items) return;
            for (const item of Array.from(items)) {
              if (item.type.startsWith("image/")) {
                const file = item.getAsFile();
                if (file) {
                  e.preventDefault();
                  void uploadImage(file);
                  break;
                }
              }
            }
          }}
          className="flex-1 resize-none bg-transparent text-base sm:text-sm leading-relaxed text-[#0B1220] placeholder:text-[#4F5D78] outline-none dark:text-[#F1F5FF] dark:placeholder:text-[#8F9EBC] max-h-[104px]"
        />
        <button
          type="button"
          onClick={() => void doSend()}
          disabled={!canSend}
          className={`flex shrink-0 items-center justify-center rounded-xl bg-[#1D4ED8] text-white transition hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#60A5FA] dark:text-white disabled:opacity-40 cursor-pointer ${
            sendLabel ? "h-9 px-3.5 text-xs font-semibold gap-1.5" : "h-9 w-9"
          }`}
          aria-label="Send message"
        >
          {disabled || uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
          {sendLabel && <span>{sendLabel}</span>}
        </button>
      </div>

      {/* Helper hint + Emoji / Attachment toolbar */}
      <div className="flex items-center justify-between px-3 pb-2 pt-0.5">
        <div className="flex items-center gap-1" ref={emojiContainerRef}>
          <div className="relative">
            <button
              type="button"
              onClick={() => setEmojiOpen((o) => !o)}
              className="rounded-xl p-1.5 text-[#4F5D78] hover:bg-[#EAEEF7] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF] cursor-pointer transition"
              title="Add emoji"
              aria-label="Add emoji"
            >
              <Smile className="h-4 w-4" />
            </button>
            {emojiOpen && (
              <div className="absolute bottom-10 left-0 z-50 w-64 rounded-2xl border border-[#D8DFEE] bg-[#FFFFFF] p-2.5 shadow-lg dark:border-[#242E47] dark:bg-[#0E1320]">
                <div className="grid grid-cols-8 gap-1">
                  {EMOJI_GROUPS.map((emoji) => (
                    <button
                      key={emoji}
                      type="button"
                      onClick={() => insertEmoji(emoji)}
                      className="flex h-7 w-7 items-center justify-center rounded-lg text-base hover:bg-[#EAEEF7] dark:hover:bg-[#161D31] cursor-pointer"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={uploading || disabled}
            onClick={() => fileRef.current?.click()}
            className="rounded-xl p-1.5 text-[#4F5D78] hover:bg-[#EAEEF7] hover:text-[#0B1220] dark:text-[#8F9EBC] dark:hover:bg-[#161D31] dark:hover:text-[#F1F5FF] cursor-pointer transition disabled:opacity-50"
            title="Attach photo"
            aria-label="Attach photo"
          >
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Paperclip className="h-4 w-4" />
            )}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void uploadImage(file);
            }}
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-[#4F5D78] dark:text-[#8F9EBC] select-none hidden sm:inline">
            Enter to send · Shift+Enter for new line
          </span>
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-[#D8DFEE] bg-[#EAEEF7] px-2.5 py-1 text-[11px] font-semibold text-[#0B1220] hover:bg-[#D8DFEE] dark:border-[#242E47] dark:bg-[#161D31] dark:text-[#F1F5FF] dark:hover:bg-[#242E47] cursor-pointer transition"
              title="Back to chats"
            >
              ← Back
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
