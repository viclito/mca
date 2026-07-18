import React from "react";
import { GraduationCap, BookOpen, Layers, Users, Shield, Github } from "lucide-react";

export const metadata = {
  title: "About | MCA Hub",
  description: "Learn more about MCA Hub - your ultimate platform for MCA study materials.",
};

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-16">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-8">
        <div className="inline-flex items-center justify-center p-4.5 rounded-2xl bg-primary text-white shadow-md shadow-primary/15 mb-4">
          <GraduationCap className="h-10 w-10" />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#1c2421]">
          About MCA Hub
        </h1>
        <p className="text-lg text-[#687771] max-w-2xl mx-auto leading-relaxed font-semibold">
          Empowering MCA students with accessible, high-quality study materials and a streamlined learning experience.
        </p>
      </section>

      {/* Mission Section */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8">
        <div className="p-8 rounded-2xl bg-white border border-[#e2eae6] shadow-sm shadow-primary/5 space-y-4 hover:shadow-md hover:scale-[1.01] transition-all duration-300 group">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-115 transition-transform">
            <BookOpen className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold text-[#1c2421]">Quality Content</h3>
          <p className="text-[#687771] text-sm leading-relaxed font-medium">
            Curated notes, textbooks, and resources tailored specifically for the MCA curriculum.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-white border border-[#e2eae6] shadow-sm shadow-primary/5 space-y-4 hover:shadow-md hover:scale-[1.01] transition-all duration-300 group">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-115 transition-transform">
            <Layers className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold text-[#1c2421]">Organized Layout</h3>
          <p className="text-[#687771] text-sm leading-relaxed font-medium">
            Navigate through courses, semesters, and subjects with ease using our intuitive sidebar.
          </p>
        </div>

        <div className="p-8 rounded-2xl bg-white border border-[#e2eae6] shadow-sm shadow-primary/5 space-y-4 hover:shadow-md hover:scale-[1.01] transition-all duration-300 group">
          <div className="h-12 w-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center group-hover:scale-115 transition-transform">
            <Users className="h-6 w-6" />
          </div>
          <h3 className="text-xl font-bold text-[#1c2421]">Community Driven</h3>
          <p className="text-[#687771] text-sm leading-relaxed font-medium">
            Built by students, for students. We constantly update our content based on feedback.
          </p>
        </div>
      </section>

      {/* Detailed Info */}
      <section className="space-y-12">
        <div className="bg-[#e6f7f3] rounded-2xl p-12 text-[#1c2421] overflow-hidden relative group border border-primary/15 shadow-sm shadow-primary/5">
          {/* Subtle depth effect */}
          <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent pointer-events-none"></div>
          
          <div className="relative z-10 space-y-8 max-w-2xl">
            <h2 className="text-4xl font-extrabold tracking-tight text-[#1c2421]">The Vision</h2>
            <p className="text-[#687771] text-lg leading-relaxed font-semibold">
              MCA Hub was born out of the need for a centralized, modern repository for MCA academic resources. 
              We believe that every student deserves access to organized knowledge.
            </p>
          </div>
        </div>

        {/* Key Contributors Section - Separate Box */}
        <div className="bg-white p-10 rounded-2xl border border-[#e2eae6] shadow-sm shadow-primary/5">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8">
            <div className="space-y-2">
              <h3 className="text-2xl font-bold flex items-center gap-3 text-[#1c2421]">
                <Users className="h-6 w-6 text-primary" />
                Key Contributors
              </h3>
              <p className="text-[#687771] font-semibold">The talented individuals behind the data and platform.</p>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-6 p-6 bg-[#f3f8f6] rounded-2xl border border-[#e2eae6]">
                <div className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-md shadow-primary/10 border-4 border-white">
                  FS
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-[#1c2421] text-lg leading-none">M Fathima Sana</h4>
                  <p className="text-xs font-bold text-primary uppercase tracking-widest py-1">Data Management & Notifications</p>
                  <p className="text-sm text-[#687771] font-medium leading-relaxed">Handles uploading data and site-wide update notifications.</p>
                </div>
              </div>

              <div className="flex items-center gap-6 p-6 bg-[#f3f8f6] rounded-2xl border border-[#e2eae6]">
                <div className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-md shadow-primary/10 border-4 border-white">
                  LS
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-[#1c2421] text-lg leading-none">Libin Sharma</h4>
                  <p className="text-xs font-bold text-primary uppercase tracking-widest py-1">Resource Management & Content</p>
                  <p className="text-sm text-[#687771] font-medium leading-relaxed">Responsible for uploading and managing reference books, question papers, and study materials.</p>
                </div>
              </div>

              <div className="flex items-center gap-6 p-6 bg-[#f3f8f6] rounded-2xl border border-[#e2eae6]">
                <div className="h-14 w-14 rounded-full bg-primary text-white flex items-center justify-center text-xl font-bold shrink-0 shadow-md shadow-primary/10 border-4 border-white">
                  B
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-[#1c2421] text-lg leading-none">Blessy</h4>
                  <p className="text-xs font-bold text-primary uppercase tracking-widest py-1">Student Representative & Data</p>
                  <p className="text-sm text-[#687771] font-medium leading-relaxed">Facilitates data collection from students and ensures smooth communication as class representative.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer info */}
      <section className="text-center pt-8 border-t border-[#e2eae6]">
        <p className="text-sm text-[#687771] font-semibold">
          &copy; {new Date().getFullYear()} MCA Hub. All rights reserved.
        </p>
      </section>
    </div>
  );
}
