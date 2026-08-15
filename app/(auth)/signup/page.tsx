import { SignupForm } from "@/components/auth/signup-form";

export default function SignupPage() {
  return (
    <main className="flex min-h-screen flex-col w-full">
      <div className="w-full">
        <SignupForm />
      </div>
    </main>
  );
}
