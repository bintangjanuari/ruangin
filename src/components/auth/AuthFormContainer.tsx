"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button, ButtonLink } from "@/components/ui/Button";
import { StatusBanner } from "@/components/ui/StatusBanner";
import { TextField } from "@/components/ui/TextField";
import { UnderlineTabs, type TabOption } from "@/components/ui/UnderlineTabs";

type AuthMode = "login" | "register";

const AUTH_TABS: readonly TabOption<AuthMode>[] = [
  { id: "login", label: "Masuk" },
  { id: "register", label: "Daftar" },
];

export function AuthFormContainer() {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("login");
  const [studioName, setStudioName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  function handleModeChange(nextMode: AuthMode) {
    setMode(nextMode);
    setFeedback(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFeedback(null);
    setIsSubmitting(true);

    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          password,
          ...(mode === "register" && studioName.trim()
            ? { name: studioName.trim() }
            : {}),
        }),
      });

      const data = (await response.json()) as { error?: string };

      if (!response.ok) {
        setFeedback({
          tone: "error",
          message:
            data.error ?? "Autentikasi gagal. Periksa kembali data Anda.",
        });
        return;
      }

      if (mode === "register") {
        setFeedback({
          tone: "success",
          message:
            "Akun berhasil dibuat. Silakan cek email verifikasi atau langsung masuk.",
        });
        setMode("login");
        return;
      }

      router.push("/dashboard");
      router.refresh();
    } catch {
      setFeedback({
        tone: "error",
        message: "Tidak dapat terhubung ke server. Coba beberapa saat lagi.",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <UnderlineTabs
        tabs={AUTH_TABS}
        activeId={mode}
        onChange={handleModeChange}
        ariaLabel="Pilih mode autentikasi"
      />

      {feedback ? (
        <StatusBanner tone={feedback.tone} message={feedback.message} />
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        {mode === "register" ? (
          <TextField
            id="auth-name"
            label="Nama Studio / Arsitek"
            type="text"
            placeholder="Studio Ruang Nusantara"
            value={studioName}
            onChange={(e) => setStudioName(e.target.value)}
            autoComplete="organization"
          />
        ) : null}

        <TextField
          id="auth-email"
          label="Email"
          type="email"
          placeholder="arsitek@ruangin.app"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
        />

        <TextField
          id="auth-password"
          label="Password"
          type="password"
          placeholder="Masukkan kata sandi"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete={mode === "login" ? "current-password" : "new-password"}
          minLength={6}
          required
        />

        <div className="flex flex-col gap-3 pt-2">
          <Button
            type="submit"
            variant="primary"
            disabled={isSubmitting}
            className="w-full"
          >
            {isSubmitting
              ? "Memproses..."
              : mode === "login"
                ? "Masuk"
                : "Daftar Akun"}
          </Button>

          <ButtonLink
            href="/demo"
            variant="secondary"
            className="w-full border-hairline-soft hover:border-ink"
          >
            Coba Demo Tanpa Login
          </ButtonLink>
        </div>
      </form>
    </div>
  );
}

