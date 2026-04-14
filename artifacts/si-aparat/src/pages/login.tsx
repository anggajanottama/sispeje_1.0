import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormField, FormItem, FormLabel, FormControl, FormMessage } from "@/components/ui/form";
import { Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  username: z.string().min(1, "Username harus diisi"),
  password: z.string().min(1, "Password harus diisi"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const { refetchUser } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const login = useLogin();

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" },
  });

  const onSubmit = async (data: LoginForm) => {
    login.mutate({ data }, {
      onSuccess: () => {
        queryClient.invalidateQueries();
        refetchUser();
        setLocation("/select-year");
      },
      onError: (err: any) => {
        toast({
          variant: "destructive",
          title: "Login Gagal",
          description: err?.response?.data?.message ?? "Username atau password salah",
        });
      },
    });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4">
            <Shield className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Si-APARAT</h1>
          <p className="text-muted-foreground text-sm mt-1">Sistem Pengelolaan Anggaran dan Arsip</p>
          <p className="text-xs text-muted-foreground">Bidang Pengembangan Aparatur — BKPSDM Pamekasan</p>
        </div>

        {/* Card */}
        <div className="bg-card rounded-2xl border border-card-border p-8 shadow-md">
          <h2 className="text-lg font-semibold text-foreground mb-6">Masuk ke Sistem</h2>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="username"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Username</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-username"
                        placeholder="Masukkan username"
                        autoComplete="username"
                        className="bg-muted/50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        data-testid="input-password"
                        type="password"
                        placeholder="Masukkan password"
                        autoComplete="current-password"
                        className="bg-muted/50"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                data-testid="button-login"
                className="w-full mt-2"
                disabled={login.isPending}
              >
                {login.isPending ? "Memproses..." : "Masuk"}
              </Button>
            </form>
          </Form>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          Hubungi administrator jika mengalami masalah login
        </p>
      </div>
    </div>
  );
}
