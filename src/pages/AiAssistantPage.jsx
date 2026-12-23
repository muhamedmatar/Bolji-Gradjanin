import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/language.jsx";

const MAX_QUESTION_LENGTH = 300;

const ERROR_MESSAGES = {
  rate_limit:
    "Dostignuto je privremeno ograničenje broja upita. Sačekajte trenutak i pokušajte ponovo — vaše pitanje je sačuvano.",
  bad_request:
    "Pitanje mora sadržavati tekst i imati najviše 300 znakova. Provjerite unos i pokušajte ponovo.",
  empty:
    "Odgovor trenutno nije dostupan za ovaj upit. Pokušajte preformulisati pitanje.",
  server:
    "Trenutno nije moguće dobiti odgovor asistenta. Provjerite vezu ili pokušajte ponovo za nekoliko trenutaka — vaše pitanje je sačuvano.",
};

export default function AiAssistantPage() {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [errorCode, setErrorCode] = useState(null);
  const nextIdRef = useRef(1);
  const activeRequestRef = useRef(0);
  const scrollContainerRef = useRef(null);
  const streamEndRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 144)}px`;
  }, [input]);

  useEffect(() => {
    if (messages.length === 0 && !errorCode) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    container.scrollTo({
      top: container.scrollHeight,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  }, [messages, isLoading, errorCode]);

  async function submitQuestion(rawText) {
    const trimmed = rawText.trim();
    if (isLoading || trimmed.length === 0) return;
    if (rawText.length > MAX_QUESTION_LENGTH) {
      setErrorCode("bad_request");
      return;
    }

    const userMessageId = nextIdRef.current++;
    const requestId = ++activeRequestRef.current;

    setErrorCode(null);
    setInput("");
    setIsLoading(true);
    setMessages((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.role === "user" && last.failed) {
        return [
          ...prev.slice(0, -1),
          { id: userMessageId, role: "user", text: trimmed, failed: false },
        ];
      }
      return [
        ...prev,
        { id: userMessageId, role: "user", text: trimmed, failed: false },
      ];
    });

    try {
      const response = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed }),
      });

      const payload = await response.json().catch(() => null);
      if (activeRequestRef.current !== requestId) return;

      if (!response.ok) {
        const nextError =
          response.status === 429
            ? "rate_limit"
            : response.status === 400
              ? "bad_request"
              : "server";
        setErrorCode(nextError);
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === userMessageId ? { ...msg, failed: true } : msg,
          ),
        );
        setInput((current) => current || trimmed);
        return;
      }

      const answerText =
        typeof payload?.answer === "string" ? payload.answer.trim() : "";

      if (!answerText) {
        setErrorCode("empty");
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === userMessageId ? { ...msg, failed: true } : msg,
          ),
        );
        setInput((current) => current || trimmed);
        return;
      }

      const assistantMessageId = nextIdRef.current++;
      setMessages((prev) => [
        ...prev,
        { id: assistantMessageId, role: "assistant", text: answerText },
      ]);
    } catch {
      if (activeRequestRef.current !== requestId) return;
      setErrorCode("server");
      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === userMessageId ? { ...msg, failed: true } : msg,
        ),
      );
      setInput((current) => current || trimmed);
    } finally {
      if (activeRequestRef.current === requestId) {
        setIsLoading(false);
      }
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    submitQuestion(input);
  }

  function handleKeyDown(event) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent?.isComposing
    ) {
      event.preventDefault();
      if (
        !isLoading &&
        input.trim().length > 0 &&
        input.length <= MAX_QUESTION_LENGTH
      ) {
        submitQuestion(input);
      }
    }
  }

  function handleClearConversation() {
    activeRequestRef.current++;
    setIsLoading(false);
    setMessages([]);
    setErrorCode(null);
    setInput("");
  }

  const trimmedLength = input.trim().length;
  const isTyping = input.length > 0;
  const isSubmitDisabled =
    isLoading || trimmedLength === 0 || input.length > MAX_QUESTION_LENGTH;

  return (
    <div className="flex h-full min-h-0 flex-1 flex-col overflow-hidden bg-[#f7f6f1] text-[#162230]">
      {/* Zone 1: Compact Fixed Sub-Header */}
      <header className="shrink-0 border-b border-[#d6d3c9] bg-[#faf9f5]">
        <div className="mx-auto flex w-full max-w-[1280px] flex-wrap items-center justify-between gap-x-6 gap-y-1.5 px-4 py-2.5 sm:px-[6vw] sm:py-3">
          <div className="min-w-0 flex-1">
            <p className="font-mono text-[10px] font-semibold tracking-[0.14em] text-[#173f73] sm:text-[11px]">
              {t("DOKUMENTOVANI ODGOVORI, BEZ PREPORUKE")}
            </p>
            <div className="mt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
              <h1
                id="assistant-title"
                className="text-lg font-bold leading-tight tracking-[-0.015em] text-[#162230] sm:text-xl"
              >
                {t("AI ")}
                <em className="italic text-[#173f73]">{t("asistent")}</em>
              </h1>
              <p className="max-w-[68ch] text-xs leading-[1.45] text-[#465464] sm:text-[13px]">
                {t(
                  "Odgovori se zasnivaju isključivo na indeksiranim izbornim dokumentima i izvještajima. Asistent ne daje preporuke za koga glasati.",
                )}
              </p>
            </div>
          </div>

          {messages.length > 0 && (
            <button
              type="button"
              disabled={isLoading}
              onClick={handleClearConversation}
              className="inline-flex min-h-11 min-w-11 shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#c99c20] bg-white px-3 py-2 text-xs font-semibold text-[#8a6200] transition-colors hover:border-[#b88714] hover:bg-[#fffdf6] hover:text-[#162230] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t("Očisti razgovor")}
            </button>
          )}
        </div>
      </header>

      {/* Zone 2: Scrollable Chat Stream */}
      <div
        ref={scrollContainerRef}
        role="log"
        aria-live="polite"
        aria-relevant="additions text"
        aria-label={t("Razgovor sa AI asistentom")}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
      >
        <div className="mx-auto flex min-h-full w-full max-w-[780px] flex-col px-4 py-5 sm:px-6 sm:py-8">
          {messages.length === 0 ? (
            <div className="my-auto py-4">
              <div className="border-l-[3px] border-l-[#b88714] pl-5 sm:pl-6">
                <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">
                  {t("MIRZA · OBJEKTIVNI VODIČ")}
                </p>
                <p className="mt-3 max-w-[60ch] font-display text-[clamp(1.1875rem,1.2vw+0.95rem,1.5rem)] font-normal leading-[1.6] text-[#162230]">
                  {t(
                    "Ovo je Mirza, vaš objektivni vodič kroz politiku i izbore u Bosni i Hercegovini — pitajte me bilo šta o pravilima glasanja, izbornim procedurama ili izvještajima o izborima.",
                  )}
                </p>
              </div>
            </div>
          ) : (
            <div className="grid gap-5">
              {messages.map((message) =>
                message.role === "user" ? (
                  <article
                    key={message.id}
                    className="min-w-0 rounded-sm border-y border-r border-y-[#e5dec9] border-r-[#e5dec9] border-l-[3px] border-l-[#b88714] bg-[#fffdf7] px-4 py-3.5 sm:px-5 sm:py-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#e5dec9]/80 pb-1.5">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6200]">
                        {t("Vi")}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#8a6200]">
                        {t("Pitanje")}
                      </span>
                    </div>
                    <p className="mt-2.5 max-w-[65ch] whitespace-pre-wrap break-words text-base font-medium leading-[1.65] text-[#162230]">
                      {message.text}
                    </p>
                  </article>
                ) : (
                  <article
                    key={message.id}
                    className="min-w-0 rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-4 py-3.5 sm:px-5 sm:py-4"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d6d3c9]/80 pb-1.5">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#173f73]">
                        Mirza
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#465464]">
                        {t("Dokumentovani odgovor")}
                      </span>
                    </div>
                    <div className="mt-2.5 max-w-[65ch] whitespace-pre-wrap break-words text-base leading-[1.65] text-[#162230]">
                      {message.text}
                    </div>
                  </article>
                ),
              )}

              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="min-w-0 rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-4 py-3.5 sm:px-5 sm:py-4"
                >
                  <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#173f73]">
                    Mirza
                  </p>
                  <p className="mt-2 max-w-[65ch] text-base leading-[1.65] text-[#465464]">
                    {t(
                      "Pretražujem indeksirane izborne dokumente i pripremam odgovor…",
                    )}
                  </p>
                </div>
              )}
            </div>
          )}

          {errorCode && (
            <div
              role="alert"
              className="mt-4 rounded-sm border-y border-r border-y-[#e5dec9] border-r-[#e5dec9] border-l-4 border-l-[#b88714] bg-white p-4 text-base leading-[1.65] text-[#162230] sm:p-5"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#8a6200]">
                {errorCode === "rate_limit"
                  ? t("Ograničenje upita")
                  : t("Obavještenje")}
              </p>
              <p className="mt-1.5 max-w-[65ch] text-sm leading-[1.65] text-[#162230] sm:text-base">
                {t(ERROR_MESSAGES[errorCode])}
              </p>
            </div>
          )}

          <div ref={streamEndRef} aria-hidden="true" />
        </div>
      </div>

      {/* Zone 3: Fixed Bottom Input Bar */}
      <div className="shrink-0 border-t border-[#d6d3c9] bg-[#f7f6f1] px-4 pt-3 pb-3.5 sm:px-6 sm:pt-3.5 sm:pb-4">
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mx-auto w-full max-w-[780px]"
        >
          <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="mirza-question-input"
              className="text-xs font-semibold text-[#162230] sm:text-sm"
            >
              {t("Vaše pitanje o izborima")}
            </label>
            <span
              id="mirza-char-count"
              className={`font-mono text-xs tabular-nums ${
                isTyping
                  ? "font-semibold text-[#b88714]"
                  : "font-medium text-[#8a6200]"
              }`}
            >
              {input.length}/{MAX_QUESTION_LENGTH}
            </span>
          </div>

          <div className="flex items-end gap-2 sm:gap-2.5">
            <textarea
              ref={textareaRef}
              id="mirza-question-input"
              name="question"
              rows={2}
              maxLength={MAX_QUESTION_LENGTH}
              aria-describedby="mirza-char-count mirza-input-hint"
              value={input}
              onChange={(event) =>
                setInput(event.target.value.slice(0, MAX_QUESTION_LENGTH))
              }
              onKeyDown={handleKeyDown}
              placeholder={t(
                "Npr. Koji dokumenti su potrebni za glasanje na biračkom mjestu?",
              )}
              className={`block max-h-36 min-h-[52px] min-w-0 flex-1 resize-none overflow-y-auto rounded-sm border-[1.5px] px-3.5 py-2.5 text-base leading-[1.5] text-[#162230] caret-[#b88714] placeholder:text-[#7a6a46] transition-colors hover:border-[#b88714] hover:bg-[#fffdf6] focus:border-[#b88714] focus:bg-[#fffdf6] focus:ring-2 focus:ring-[#b88714]/40 focus:outline-none focus-visible:outline-[2px] focus-visible:outline-offset-0 focus-visible:outline-[#b88714] ${
                isTyping
                  ? "border-[#b88714] bg-[#fffdf6] ring-2 ring-[#c99c20]/35"
                  : "border-[#c99c20] bg-white"
              }`}
            />

            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="inline-flex min-h-[52px] min-w-11 shrink-0 cursor-pointer items-center justify-center whitespace-nowrap rounded-sm border border-[#b88714] bg-[#b88714] px-3.5 py-2.5 text-sm font-semibold text-white transition-colors hover:border-[#966c0e] hover:bg-[#966c0e] focus-visible:outline-[2.5px] focus-visible:outline-offset-[2px] focus-visible:outline-[#b88714] disabled:cursor-not-allowed disabled:border-[#dfd3b0] disabled:bg-[#ebe3ca] disabled:text-[#8a7642] sm:px-5"
            >
              {isLoading ? t("Slanje…") : t("Pošalji pitanje")}
            </button>
          </div>

          <p
            id="mirza-input-hint"
            className="mt-1.5 max-w-[65ch] text-[11px] leading-[1.45] text-[#465464] sm:text-xs"
          >
            {t(
              "Ne unosite JMB, adresu ni druge lične podatke. Enter šalje pitanje.",
            )}
          </p>
        </form>
      </div>
    </div>
  );
}
