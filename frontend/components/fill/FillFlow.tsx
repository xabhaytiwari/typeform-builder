"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ApiError } from "@/lib/api";
import { useSubmitResponse } from "@/lib/hooks/public";
import { isThemed, themeVars } from "@/lib/themes";
import { validateAnswer } from "@/lib/validation";
import type { AnswerValue, FormDetail } from "@/lib/types";
import { ProgressBar } from "./ProgressBar";
import { QuestionScreen } from "./QuestionScreen";
import { ThankYouScreen } from "./ThankYouScreen";
import { WelcomeScreen } from "./WelcomeScreen";

type Step = "welcome" | "question" | "thankyou";

export function FillFlow({ form }: { form: FormDetail }) {
  const questions = form.questions;
  const submit = useSubmitResponse(form.public_id ?? "");

  const [step, setStep] = useState<Step>("welcome");
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [answers, setAnswers] = useState<Record<string, AnswerValue>>({});
  const [error, setError] = useState<string | null>(null);

  // A ref mirror of `answers`, kept in sync synchronously. Selecting an option
  // can auto-advance (and, on the last question, submit) in the same tick before
  // React flushes state, so navigation/submit must read the latest value here.
  const answersRef = useRef<Record<string, AnswerValue>>({});

  const current = questions[index];
  const isLast = index === questions.length - 1;

  const setAnswer = useCallback((questionId: string, value: AnswerValue) => {
    answersRef.current = { ...answersRef.current, [questionId]: value };
    setAnswers(answersRef.current);
    setError(null);
  }, []);

  const start = useCallback(() => {
    if (questions.length === 0) return;
    setDirection(1);
    setIndex(0);
    setStep("question");
  }, [questions.length]);

  const doSubmit = useCallback(() => {
    const latest = answersRef.current;
    const payload = questions
      .map((q) => ({ question_id: q.id, value: latest[q.id] ?? null }))
      .filter((a) => a.value !== null && a.value !== "" &&
        !(Array.isArray(a.value) && a.value.length === 0));

    submit.mutate(payload, {
      onSuccess: () => setStep("thankyou"),
      onError: (err) => {
        if (err instanceof ApiError && err.status === 422 && err.errors) {
          // Jump back to the first question the server rejected.
          const firstBadIndex = questions.findIndex((q) => err.errors[q.id]);
          if (firstBadIndex >= 0) {
            setDirection(-1);
            setIndex(firstBadIndex);
            setError(err.errors[questions[firstBadIndex].id]);
            return;
          }
        }
        setError("Something went wrong submitting your response. Please try again.");
      },
    });
  }, [questions, submit]);

  const goNext = useCallback(() => {
    if (!current) return;
    const validationError = validateAnswer(
      current,
      answersRef.current[current.id] ?? null,
    );
    if (validationError) {
      setError(validationError);
      return;
    }
    setError(null);
    if (isLast) {
      doSubmit();
    } else {
      setDirection(1);
      setIndex((i) => i + 1);
    }
  }, [current, answers, isLast, doSubmit]);

  const goPrev = useCallback(() => {
    setError(null);
    if (index === 0) {
      setStep("welcome");
      return;
    }
    setDirection(-1);
    setIndex((i) => i - 1);
  }, [index]);

  // ---- Keyboard navigation -------------------------------------------------

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const inTextField =
        target.tagName === "INPUT" || target.tagName === "TEXTAREA";

      if (step === "welcome") {
        if (e.key === "Enter") {
          e.preventDefault();
          start();
        }
        return;
      }
      if (step !== "question" || !current) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "Enter" && !inTextField) {
        e.preventDefault();
        goNext();
      } else if (!inTextField) {
        handleShortcut(e.key);
      }
    };

    // Letter keys select choices; number keys set ratings (Typeform-style).
    const handleShortcut = (key: string) => {
      if (!current) return;
      if (current.type === "multiple_choice" || current.type === "dropdown") {
        const choices = current.options?.choices ?? [];
        const pos = key.toUpperCase().charCodeAt(0) - 65;
        if (pos >= 0 && pos < choices.length) {
          if (current.type === "multiple_choice" && current.options?.allow_multiple) {
            const existing = Array.isArray(answersRef.current[current.id])
              ? (answersRef.current[current.id] as string[])
              : [];
            const next = existing.includes(choices[pos])
              ? existing.filter((c) => c !== choices[pos])
              : [...existing, choices[pos]];
            setAnswer(current.id, next);
          } else {
            setAnswer(current.id, choices[pos]);
          }
        }
      } else if (current.type === "rating") {
        const n = Number(key);
        const steps = current.options?.steps ?? 5;
        if (n >= 1 && n <= steps) setAnswer(current.id, n);
      } else if (current.type === "yes_no") {
        if (key.toLowerCase() === "y") setAnswer(current.id, "yes");
        if (key.toLowerCase() === "n") setAnswer(current.id, "no");
      }
    };

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, current, goNext, goPrev, start, setAnswer]);

  // ---- Render --------------------------------------------------------------

  return (
    // The form's theme overrides the design tokens for everything inside this
    // container, so every fill component themes automatically.
    <div
      className="relative min-h-screen overflow-hidden bg-app"
      style={themeVars(form.settings.theme)}
    >
      {step === "question" && (
        <ProgressBar current={index + 1} total={questions.length} />
      )}

      {/*
        Enter-only transition: React unmounts the previous screen and the new
        one animates in from a direction-aware offset. This avoids relying on
        AnimatePresence exit (unreliable with React 19 + framer-motion here) and
        still reads as forward/back motion.
      */}
      <motion.div
        key={step === "question" ? `q-${index}` : step}
        initial={{ y: direction >= 0 ? 44 : -44, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      >
        {step === "welcome" && <WelcomeScreen form={form} onStart={start} />}

        {step === "question" && current && (
          <QuestionScreen
            question={current}
            index={index}
            total={questions.length}
            value={answers[current.id] ?? null}
            error={error}
            isLast={isLast}
            onChange={(v) => setAnswer(current.id, v)}
            onNext={goNext}
            submitting={submit.isPending}
          />
        )}

        {step === "thankyou" && (
          <ThankYouScreen message={form.settings.thank_you_message} />
        )}
      </motion.div>

      {/* Back control, hidden on welcome/thank-you. */}
      {step === "question" && (
        <button
          onClick={goPrev}
          className="fixed bottom-6 right-6 flex h-9 items-center gap-1 rounded-lg border border-line bg-surface px-3 text-sm text-muted shadow-sm hover:text-ink"
        >
          ← Back
        </button>
      )}

      {/* Light/dark toggle only when the creator hasn't fixed a theme. */}
      {!isThemed(form.settings.theme) && (
        <ThemeToggle className="fixed bottom-6 left-6 border border-line bg-surface shadow-sm" />
      )}
    </div>
  );
}
