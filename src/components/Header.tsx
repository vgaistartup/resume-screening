'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { authService } from '@/lib/db/services';
import { LogOut, Settings, Award, Layers } from 'lucide-react';

export default function Header() {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    authService.getCurrentUser().then(setUser);
  }, []);

  const handleLogout = async () => {
    await authService.logout();
    router.push('/login');
  };

  const navItems = [
    { name: 'Dashboard', href: '/dashboard', icon: Layers },
    { name: 'Settings', href: '/settings', icon: Settings },
  ];

  return (
    <header className="glass sticky top-0 z-50 w-full border-b border-gray-800 px-6 py-4">
      <div className="mx-auto flex max-w-7xl items-center justify-between">
        {/* Logo */}
        <Link href="/dashboard" className="flex items-center gap-3 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-600 font-bold text-white transition-all duration-300 group-hover:scale-105 group-hover:bg-orange-500 shadow-[0_4px_12px_rgba(249,115,22,0.15)]">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <span className="bg-gradient-to-r from-gray-900 via-gray-700 to-orange-600 bg-clip-text text-xl font-bold tracking-tight text-transparent">
              OracleScreen
            </span>
            <p className="text-[10px] font-semibold uppercase tracking-widest text-orange-600">
              Domain-Master ATS
            </p>
          </div>
        </Link>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center gap-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname.startsWith(item.href);
            return (
              <Link
                key={item.name}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-orange-600/10 text-orange-600 border border-orange-500/20'
                    : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900 border border-transparent'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Profile / Logout */}
        <div className="flex items-center gap-4">
          {user && (
            <div className="hidden lg:block text-right">
              <p className="text-xs font-semibold text-gray-300">{user.email}</p>
              <p className="text-[9px] uppercase tracking-wider text-orange-600 font-bold">
                Oracle Specialist
              </p>
            </div>
          )}

          <button
            onClick={handleLogout}
            className="flex items-center justify-center gap-2 rounded-lg border border-gray-800 bg-gray-900/50 p-2.5 text-gray-400 hover:border-red-500/20 hover:bg-red-50 hover:text-red-500 transition-all duration-200"
            title="Log Out"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden md:inline text-xs font-semibold">Sign Out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
