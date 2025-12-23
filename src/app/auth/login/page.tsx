import { createClient } from '@/utils/supabase/server';
import { redirect } from 'next/navigation';
import LoginForm from './LoginForm';
import Footer from '@/app/components/Footer';
import Header from '@/components/Header';

export default async function LoginPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return (
    <main className="min-h-screen text-white antialiased flex flex-col relative">
      <Header />
      {/* Background Gradients - Additional overlay */}
      <div className="fixed inset-0 -z-20 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 blur-[100px] w-[1000px] h-[400px] bg-orange-900/20 rounded-full"></div>
        <div className="absolute bottom-0 right-1/4 blur-[120px] w-[800px] h-[300px] bg-amber-900/15 rounded-full"></div>
      </div>

      {/* Main Content - Centered */}
      <div className="flex-1 flex items-center justify-center py-12 px-4 pt-24">
        <div className="max-w-md w-full">
          <div className="glass-panel rounded-2xl p-8">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-semibold tracking-tight mb-2 text-white font-display">
                Welcome Back
              </h1>
              <p className="text-neutral-400">Sign in to create and manage your short links</p>
            </div>
            <LoginForm />
          </div>
        </div>
      </div>

      {/* Footer at Bottom */}
      <Footer />
    </main>
  );
}
