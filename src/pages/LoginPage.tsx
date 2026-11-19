import * as React from "react";
import { Eye, EyeOff, HeartPulse } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { ModeToggle } from "@/components/mode-toggle";

export function LoginPage() {
  const { signIn, signUp } = useAuth();

  const [loginEmail, setLoginEmail] = React.useState("");
  const [loginPassword, setLoginPassword] = React.useState("");
  const [loginError, setLoginError] = React.useState("");
  const [loginLoading, setLoginLoading] = React.useState(false);
  const [showLoginPw, setShowLoginPw] = React.useState(false);

  const [regFullname, setRegFullname] = React.useState("");
  const [regEmail, setRegEmail] = React.useState("");
  const [regPassword, setRegPassword] = React.useState("");
  const [regError, setRegError] = React.useState("");
  const [regLoading, setRegLoading] = React.useState(false);
  const [showRegPw, setShowRegPw] = React.useState(false);

  const [activeTab, setActiveTab] = React.useState("login");

  const handleLogin = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim()) {
      setLoginError("Email tidak boleh kosong.");
      return;
    }
    if (!loginPassword.trim()) {
      setLoginError("Password tidak boleh kosong.");
      return;
    }
    if (loginPassword.length < 8) {
      setLoginError("Password minimal 8 karakter.");
      return;
    }

    setLoginLoading(true);
    const { error } = await signIn(loginEmail.trim(), loginPassword);
    if (error) setLoginError(error);
    setLoginLoading(false);
  };

  const handleRegister = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setRegError("");

    if (!regFullname.trim()) {
      setRegError("Nama lengkap tidak boleh kosong.");
      return;
    }
    if (regFullname.trim().length < 3) {
      setRegError("Nama lengkap minimal 3 karakter.");
      return;
    }
    if (!regEmail.trim()) {
      setRegError("Email tidak boleh kosong.");
      return;
    }
    if (regPassword.length < 8) {
      setRegError("Password minimal 8 karakter.");
      return;
    }

    setRegLoading(true);
    const { error } = await signUp(
      regEmail.trim(),
      regPassword,
      regFullname.trim(),
    );
    if (error) {
      setRegError(error);
      setRegLoading(false);
      return;
    }

    toast.success("Akun berhasil dibuat. Silakan masuk.");
    setLoginEmail(regEmail.trim());
    setLoginPassword(regPassword);
    setActiveTab("login");
    setRegLoading(false);
  };

  return (
    <div className="relative flex min-h-svh items-center justify-center overflow-hidden bg-muted/30 p-4">
      <div
        aria-hidden
        className="pointer-events-none absolute -top-40 -right-32 size-96 rounded-full bg-primary/10 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-48 -left-32 size-96 rounded-full bg-emerald-500/10 blur-3xl"
      />
      <div className="absolute top-4 right-4">
        <ModeToggle />
      </div>

      <div className="relative w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <div className="flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <HeartPulse className="size-8" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Posyandu Sehat
            </h1>
            <p className="text-sm text-muted-foreground">
              Sistem Informasi Pelayanan Posyandu
            </p>
          </div>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="text-lg">Selamat Datang</CardTitle>
            <CardDescription>
              Masuk atau daftarkan akun baru untuk melanjutkan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-6 w-full">
                <TabsTrigger value="login" className="flex-1">
                  Masuk
                </TabsTrigger>
                <TabsTrigger value="register" className="flex-1">
                  Daftar
                </TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      autoComplete="email"
                      placeholder="contoh@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="login-password"
                        type={showLoginPw ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="Masukkan password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPw((v) => !v)}
                        aria-label={
                          showLoginPw
                            ? "Sembunyikan password"
                            : "Tampilkan password"
                        }
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showLoginPw ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  {loginError && (
                    <p role="alert" className="text-sm text-destructive">
                      {loginError}
                    </p>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={loginLoading}
                  >
                    {loginLoading ? "Memuat..." : "Masuk"}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="register">
                <form onSubmit={handleRegister} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="reg-fullname">Nama Lengkap</Label>
                    <Input
                      id="reg-fullname"
                      placeholder="Nama lengkap petugas"
                      value={regFullname}
                      onChange={(e) => setRegFullname(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-email">Email</Label>
                    <Input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      placeholder="contoh@email.com"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="reg-password">Password</Label>
                    <div className="relative">
                      <Input
                        id="reg-password"
                        type={showRegPw ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                        value={regPassword}
                        onChange={(e) => setRegPassword(e.target.value)}
                        className="pr-10"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPw((v) => !v)}
                        aria-label={
                          showRegPw
                            ? "Sembunyikan password"
                            : "Tampilkan password"
                        }
                        className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                      >
                        {showRegPw ? (
                          <EyeOff className="size-4" />
                        ) : (
                          <Eye className="size-4" />
                        )}
                      </button>
                    </div>
                  </div>
                  {regError && (
                    <p role="alert" className="text-sm text-destructive">
                      {regError}
                    </p>
                  )}
                  <Button
                    type="submit"
                    className="w-full"
                    disabled={regLoading}
                  >
                    {regLoading ? "Mendaftarkan..." : "Daftar Sekarang"}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-xs text-muted-foreground">
          Posyandu Sehat &copy; {new Date().getFullYear()} &mdash; Sistem
          Informasi Pelayanan Posyandu
        </p>
      </div>
    </div>
  );
}
