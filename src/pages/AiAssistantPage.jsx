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
  const streamEndRef = useRef(null);

  useEffect(() => {
    if (messages.length === 0 && !errorCode) return;
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    streamEndRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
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
  const isSubmitDisabled =
    isLoading || trimmedLength === 0 || input.length > MAX_QUESTION_LENGTH;

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 text-[#162230] sm:px-[6vw] sm:py-14">
      <header className="border-b border-[#d6d3c9] pb-6 sm:pb-8">
        <p className="max-w-[65ch] font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">
          {t("DOKUMENTOVANI ODGOVORI, BEZ PREPORUKE")}
        </p>
        <h1
          id="assistant-title"
          className="mt-3 max-w-[22ch] scroll-mt-24 text-[clamp(2rem,3.4vw+1rem,3.25rem)] font-bold leading-[1.12] tracking-[-0.02em] text-[#162230]"
        >
          {t("AI ")}
          <em className="italic text-[#173f73]">{t("asistent")}</em>
        </h1>
        <p className="mt-4 max-w-[65ch] text-base leading-[1.65] text-[#465464] sm:text-[1.0625rem]">
          {t(
            "Odgovori se zasnivaju isključivo na indeksiranim izbornim dokumentima i izvještajima. Asistent ne daje preporuke za koga glasati.",
          )}
        </p>
      </header>

      <div className="mt-8 rounded-sm border border-[#d6d3c9] bg-[#efede4] p-4 sm:mt-10 sm:p-7">
        {messages.length > 0 && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-[#d6d3c9] pb-3">
            <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">
              {t("MIRZA · OBJEKTIVNI VODIČ")}
            </p>
            <button
              type="button"
              disabled={isLoading}
              onClick={handleClearConversation}
              className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-sm border border-[#9aa4b0] bg-white px-3.5 py-2 text-xs font-semibold text-[#162230] transition-colors hover:border-[#173f73] hover:bg-[#e7edf5] hover:text-[#173f73] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {t("Očisti razgovor")}
            </button>
          </div>
        )}

        <div
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
          aria-label={t("Razgovor sa AI asistentom")}
          className="min-w-0"
        >
          {messages.length === 0 ? (
            <div className="flex min-h-[180px] flex-col justify-center rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-5 py-7 sm:min-h-[210px] sm:px-8 sm:py-9">
              <p className="font-mono text-xs font-semibold tracking-[0.14em] text-[#173f73]">
                {t("MIRZA · OBJEKTIVNI VODIČ")}
              </p>
              <p className="mt-3 max-w-[62ch] font-display text-[clamp(1.125rem,1.1vw+0.9rem,1.375rem)] font-normal leading-[1.6] text-[#162230]">
                {t(
                  "Ovo je Mirza, vaš objektivni vodič kroz politiku i izbore u Bosni i Hercegovini — pitajte me bilo šta o pravilima glasanja, izbornim procedurama ili izvještajima o izborima.",
                )}
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {messages.map((message) =>
                message.role === "user" ? (
                  <article
                    key={message.id}
                    className="min-w-0 rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#9aa4b0] bg-[#faf9f5] px-4 py-4 sm:px-6 sm:py-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d6d3c9]/80 pb-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#465464]">
                        {t("Vi")}
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#465464]">
                        {t("Pitanje")}
                      </span>
                    </div>
                    <p className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words text-base font-medium leading-[1.65] text-[#162230]">
                      {message.text}
                    </p>
                  </article>
                ) : (
                  <article
                    key={message.id}
                    className="min-w-0 rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-4 py-4 sm:px-6 sm:py-5"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-[#d6d3c9]/80 pb-2">
                      <span className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#173f73]">
                        Mirza
                      </span>
                      <span className="font-mono text-[11px] tracking-[0.08em] text-[#465464]">
                        {t("Dokumentovani odgovor")}
                      </span>
                    </div>
                    <div className="mt-3 max-w-[65ch] whitespace-pre-wrap break-words text-base leading-[1.65] text-[#162230]">
                      {message.text}
                    </div>
                  </article>
                ),
              )}

              {isLoading && (
                <div
                  role="status"
                  aria-live="polite"
                  className="min-w-0 rounded-sm border-y border-r border-y-[#d6d3c9] border-r-[#d6d3c9] border-l-[3px] border-l-[#173f73] bg-white px-4 py-4 sm:px-6 sm:py-5"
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
              className="mt-4 rounded-sm border-l-4 border-[#b88714] bg-white p-4 text-base leading-[1.65] text-[#162230] sm:p-5"
            >
              <p className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-[#162230]">
                {errorCode === "rate_limit"
                  ? t("Ograničenje upita")
                  : t("Obavještenje")}
              </p>
              <p className="mt-1.5 max-w-[65ch] text-sm leading-[1.65] text-[#465464] sm:text-base">
                {t(ERROR_MESSAGES[errorCode])}
              </p>
            </div>
          )}

          <div ref={streamEndRef} aria-hidden="true" />
        </div>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-5 border-t border-[#d6d3c9] pt-5 sm:mt-6 sm:pt-6"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <label
              htmlFor="mirza-question-input"
              className="text-sm font-semibold text-[#162230]"
            >
              {t("Vaše pitanje o izborima")}
            </label>
            <span
              id="mirza-char-count"
              className={`font-mono text-xs tabular-nums ${
                input.length >= 280
                  ? "font-semibold text-[#173f73]"
                  : "font-medium text-[#465464]"
              }`}
            >
              {input.length}/{MAX_QUESTION_LENGTH}
            </span>
          </div>

          <textarea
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
            className="mt-2 block min-h-[60px] w-full max-w-full min-w-0 resize-y rounded-sm border border-[#9aa4b0] bg-white px-3.5 py-3 text-base leading-[1.55] text-[#162230] placeholder:text-[#465464]/75 transition-colors hover:border-[#173f73] focus:border-[#173f73] focus-visible:outline-[2.5px] focus-visible:outline-offset-[3px] focus-visible:outline-[#b88714]"
          />

          <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p
              id="mirza-input-hint"
              className="max-w-[60ch] text-xs leading-[1.6] text-[#465464]"
            >
              {t(
                "Ne unosite JMB, adresu ni druge lične podatke. Enter šalje pitanje.",
              )}
            </p>
            <button
              type="submit"
              disabled={isSubmitDisabled}
              className="inline-flex min-h-12 min-w-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-sm border border-[#173f73] bg-[#173f73] px-5 py-3 text-sm font-semibold text-[#f7f6f1] transition-colors hover:border-[#102d54] hover:bg-[#102d54] disabled:cursor-not-allowed disabled:border-[#9aa4b0] disabled:bg-[#9aa4b0] disabled:text-[#f7f6f1] sm:w-auto"
            >
              {isLoading ? t("Slanje…") : t("Pošalji pitanje")}
            </button>
          </div>
        </form>
      </div>

      <p className="mt-10 max-w-[65ch] border-t border-[#d6d3c9] pt-5 text-sm leading-[1.65] text-[#465464]">
        {t(
          "Mirza pretražuje isključivo dokumente uključene u projektnu bazu izvora i može pogriješiti u sažimanju. Za zvanična tumačenja uvijek provjerite izvorne objave Centralne izborne komisije BiH.",
        )}
      </p>
    </div>
  );
}
