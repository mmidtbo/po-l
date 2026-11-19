import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { apiSafe } from "@/lib/api/axios";
import {
  AUTH_CURRENT,
  AUTH_DELETE_ACCOUNT,
  AUTH_NAME,
  formatDateTime,
  initials,
  type User,
} from "@/lib/types";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";
import { Key, Lock, Trash2, User as UserIcon } from "lucide-react";
import * as React from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

export default function TabbedUserProfile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user, loading } = useAuth();

  const [fullname, setFullname] = React.useState("");
  const [savingName, setSavingName] = React.useState(false);

  const [oldPassword, setOldPassword] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [changingPassword, setChangingPassword] = React.useState(false);

  const [showDeleteAlert, setShowDeleteAlert] = React.useState(false);
  const [deletingAccount, setDeletingAccount] = React.useState(false);

  React.useEffect(() => {
    if (user) setFullname(user.fullname ?? "");
  }, [user]);

  const nameChanged = fullname.trim() !== (user?.fullname ?? "");

  async function handleSaveName() {
    const nextName = fullname.trim();
    if (!nextName) {
      toast.error("Nama lengkap tidak boleh kosong.");
      return;
    }
    if (nextName.length < 3) {
      toast.error("Nama lengkap minimal 3 karakter.");
      return;
    }

    setSavingName(true);
    const res = await apiSafe.patch(AUTH_NAME, { fullname: nextName });
    setSavingName(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    queryClient.setQueryData<User | null>(["auth_user"], (prev) =>
      prev ? { ...prev, fullname: nextName } : prev,
    );
    setFullname(nextName);
    toast.success("Nama berhasil diubah.");
  }

  async function handleChangePassword() {
    if (!oldPassword) {
      toast.error("Password saat ini wajib diisi.");
      return;
    }
    if (newPassword.length < 8) {
      toast.error("Password baru minimal 8 karakter.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Konfirmasi password tidak cocok.");
      return;
    }
    if (newPassword === oldPassword) {
      toast.error("Password baru harus berbeda dari password saat ini.");
      return;
    }

    setChangingPassword(true);
    const res = await apiSafe.patch(AUTH_CURRENT, {
      password_old: oldPassword,
      password: newPassword,
    });
    setChangingPassword(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Password berhasil diubah.");
    setOldPassword("");
    setNewPassword("");
    setConfirmPassword("");
  }

  async function handleDeleteAccount() {
    if (!user) return;
    setDeletingAccount(true);
    const res = await apiSafe.delete(AUTH_DELETE_ACCOUNT, {
      email: user.username,
    });
    setDeletingAccount(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success("Akun berhasil dihapus.");
    queryClient.clear();
    navigate("/login");
    setShowDeleteAlert(false);
  }

  if (loading || !user) {
    return (
      <div className="container mx-auto px-4 py-6 md:px-6 2xl:max-w-[1400px]">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center gap-6">
            <Skeleton className="size-20 rounded-full" />
            <div className="space-y-2">
              <Skeleton className="h-6 w-48" />
              <Skeleton className="h-4 w-36" />
            </div>
          </div>
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  return (
    <>
      <AlertDialog open={showDeleteAlert} onOpenChange={setShowDeleteAlert}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogMedia>
              <Trash2 className="size-5" />
            </AlertDialogMedia>
            <AlertDialogTitle>Konfirmasi Hapus Akun</AlertDialogTitle>
            <AlertDialogDescription>
              Akun ini akan dihapus permanen. Anda akan keluar dari sistem dan
              tidak bisa masuk kembali dengan akun ini. Lanjutkan?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deletingAccount}>
              Batal
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleDeleteAccount}
              disabled={deletingAccount}
            >
              {deletingAccount ? "Menghapus..." : "Ya, Hapus Akun"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <div className="container mx-auto px-4 py-6 md:px-6 2xl:max-w-[1400px]">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center gap-6">
            <Avatar className="size-20">
              <AvatarFallback className="text-xl">
                {initials(user.fullname ?? user.username)}
              </AvatarFallback>
            </Avatar>
            <div>
              <h1 className="text-2xl font-semibold">Pengaturan Akun</h1>
              <p className="text-sm text-muted-foreground">
                Kelola profil dan keamanan akun petugas posyandu.
              </p>
            </div>
          </div>

          <Tabs defaultValue="profile" className="space-y-6">
            <TabsList className="h-auto w-full justify-start gap-6 bg-transparent p-0">
              <TabsTrigger
                value="profile"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <UserIcon className="mr-2 size-4" />
                Profil
              </TabsTrigger>
              <TabsTrigger
                value="security"
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
              >
                <Lock className="mr-2 size-4" />
                Keamanan
              </TabsTrigger>
            </TabsList>

            <TabsContent value="profile" className="space-y-6">
              <Card className="p-0">
                <CardContent className="p-6">
                  <h2 className="mb-4 text-lg font-semibold">Detail Profil</h2>
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="space-y-2 md:col-span-2">
                      <Label htmlFor="fullname">Nama lengkap</Label>
                      <Input
                        id="fullname"
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="Nama lengkap petugas"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={user.username}
                        readOnly
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Peran</Label>
                      <div className="flex h-8 items-center">
                        <Badge variant="outline" className="px-2 py-1">
                          Petugas Posyandu
                        </Badge>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label>Terdaftar sejak</Label>
                      <div className="flex h-8 items-center text-sm text-muted-foreground">
                        {formatDateTime(user.created_at)}
                      </div>
                    </div>
                    <div className="flex items-end md:col-span-2">
                      <Button
                        onClick={handleSaveName}
                        disabled={savingName || !nameChanged}
                      >
                        {savingName ? "Menyimpan..." : "Simpan Nama"}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="security" className="space-y-6">
              <Card className="p-0">
                <CardContent className="p-6">
                  <h2 className="mb-4 text-lg font-semibold">Ganti Password</h2>
                  <div className="max-w-md space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="oldPassword">Password saat ini</Label>
                      <Input
                        id="oldPassword"
                        type="password"
                        autoComplete="current-password"
                        placeholder="Masukkan password lama"
                        value={oldPassword}
                        onChange={(e) => setOldPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="newPassword">Password baru</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Minimal 8 karakter"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="confirmPassword">
                        Konfirmasi password baru
                      </Label>
                      <Input
                        id="confirmPassword"
                        type="password"
                        autoComplete="new-password"
                        placeholder="Ulangi password baru"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                    <Button
                      onClick={handleChangePassword}
                      disabled={changingPassword}
                    >
                      <Key className="mr-2 size-4" />
                      {changingPassword ? "Menyimpan..." : "Simpan Password"}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-destructive/50 p-0">
                <CardContent className="p-6">
                  <h2 className="mb-4 text-lg font-semibold text-destructive">
                    Hapus Akun
                  </h2>
                  <p className="mb-4 text-sm text-muted-foreground">
                    Menghapus akun akan mengeluarkan Anda dari sistem secara
                    permanen. Tindakan ini tidak dapat dibatalkan.
                  </p>
                  <Button
                    variant="destructive"
                    onClick={() => setShowDeleteAlert(true)}
                  >
                    <Trash2 className="mr-2 size-4" />
                    Hapus Akun
                  </Button>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
