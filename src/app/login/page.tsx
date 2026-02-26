  "use client";

  import { useState } from "react";
  import Button from "@/components/Button";
  import { Eye, EyeOff, AlertCircle } from "lucide-react";
  import Image from "next/image";
  import { useRouter } from "next/navigation";





  export default function LoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const validateEmail = (email: string) => {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    };

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      // Validation
      if (!email || !password) {
        setError("Veuillez remplir tous les champs");
        return;
      }

      if (!validateEmail(email)) {
        setError("Veuillez entrer une adresse email valide");
        return;
      }

      if (password.length < 6) {
        setError("Le mot de passe doit contenir au moins 6 caractères");
        return;
      }

      setIsLoading(true);

      //API call
  try {
        // 1. Appel à TON serveur NestJS sur le port 4000
        const response = await fetch("http://localhost:4000/api/auth/login", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ 
            email: email, 
            password: password, 
          }),
        });

        const data = await response.json();

        // 2. Si le serveur répond avec une erreur (ex: mauvais mot de passe)
        if (!response.ok) {
          throw new Error(data.message || "Identifiants incorrects");
        }

        // 3. On enregistre le Token (le badge) dans le COOKIE
        document.cookie = `token=${data.access_token}; path=/; max-age=3600; SameSite=Lax`;
        // 4. On redirige vers le dashboard
        router.push("/dashboard");

      } catch (err: any) {
        // Affiche l'erreur réelle venant du backend
        setError(err.message || "Impossible de contacter le serveur.");
      } finally {
        setIsLoading(false);
      }
    };






    return (
      <div className="min-h-screen flex">
        <div className="flex-1 lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
          <div className="w-full max-w-md space-y-8">
            <Image
              src="logos/logo.svg"
              alt="Glitz Logo"
              className="mx-auto"
              height={150}
              width={200}
            />

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
                  <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
                  <p className="text-sm text-red-600">{error}</p>
                </div>
              )}

              {/* Email Field */}
              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setError("");
                  }}
                  placeholder="alex.jordan@gmail.com"
                  className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all ${
                    error ? "border-red-300" : "border-gray-200"
                  }`}
                  required
                  disabled={isLoading}
                />
              </div>

              {/* Password Field */}
              <div>
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Mot de passe
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    placeholder="••••••••••"
                    className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all pr-12 ${
                      error ? "border-red-300" : "border-gray-200"
                    }`}
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                    disabled={isLoading}
                  >
                    {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                  </button>
                </div>
              </div>

              {/* Login Button */}
              <Button
                type="submit"
                variant="primary"
                size="full"
                disabled={isLoading}
              >
                {isLoading ? "Connexion..." : "Se connecter"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    );
  }
