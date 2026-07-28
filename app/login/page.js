import LoginForm from "@/components/LoginForm";
import Image from "next/image";

export default function LoginPage() {
  return (
    <main className="min-h-screen w-full flex flex-col md:flex-row bg-[#eff2f8] font-sans antialiased">
      {/* Left Panel */}
      <div className="w-full md:w-1/2 flex flex-col justify-center items-center px-8 py-12 bg-[#eff2f8]">
        <div className="w-full max-w-[340px] flex flex-col items-center">
          <div className="mb-4">
            <Image
              src="/logo.png"
              alt="Logo"
              width={56}
              height={56}
              className="object-contain"
            />
          </div>

          <h1 className="text-[20px] font-semibold text-[#1e293b] mb-1">
            Sign in
          </h1>
          <p className="text-[12px] text-[#64748b] text-center leading-[1.45] mb-6 max-w-[280px]">
            Manage client organizations, subscriptions, and configuration.
          </p>

          <LoginForm />
        </div>
      </div>

      {/* Right Panel - Exact background `#214dbd` & subtitle `#93c5fd` */}
      <div 
        className="hidden md:flex md:w-1/2 text-white flex-col justify-center px-12 md:px-16 relative overflow-hidden"
        style={{
          backgroundColor: '#214dbd',
          backgroundImage: `radial-gradient(rgba(255, 255, 255, 0.2) 1.2px, transparent 1.2px)`,
          backgroundSize: '22px 22px'
        }}
      >
        <div className="max-w-[440px] z-10 pl-2">
          <h2 className="text-[24px] font-semibold text-white leading-[1.3] mb-3 tracking-normal">
            One console for every club you run.
          </h2>
          
          <p className="text-[#93c5fd] text-[12.5px] font-normal leading-[1.6]">
            Organizations, subscriptions, and per-tenant feature configuration — precise, fast, and built for daily operation.
          </p>
        </div>
      </div>
    </main>
  );
}