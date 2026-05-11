import React from 'react';
import { Sidebar } from './Sidebar';
import { Outlet } from 'react-router-dom';

export const Layout = () => {
  return (
    <div className="min-h-screen bg-background transition-colors duration-300">
      <Sidebar />
      <main className="md:pl-72 pb-20 md:pb-0 transition-all duration-300">
        <div className="max-w-5xl mx-auto p-4 md:p-8 pt-8 md:pt-12">
          <Outlet />
        </div>
      </main>
    </div>
  );
};
